import express from 'express'
import cors from 'cors'
import axios from 'axios'
import dotenv from 'dotenv'

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

const PORT = 3001 // 后端服务端口，json-server 是 3000

// 读取商品列表（缓存，避免每次读文件）
let cachedProducts = []
async function fetchAllProducts() {
    const res = await axios.get('http://localhost:3000/products')
    cachedProducts = res.data
    return cachedProducts
}

// 每隔 30 秒刷新一次缓存（可选）
setInterval(fetchAllProducts, 30000)
fetchAllProducts()


const USE_LLM = true; // true开启硅基大模型，false完全关闭，只用本地正则

async function rewriteQuery(userQuery) {
    // ================= 关闭大模型：纯正则模式 =================
    if (!USE_LLM) {
        let priceMin = null;
        let priceMax = null;
        let sort = '';
        let order = '';
        let keywords = userQuery;

        // 区间价格
        const rangeMatch = userQuery.match(/(\d+\.?\d*)\s*元?\s*(?:到|~|-)\s*元?\s*(\d+\.?\d*)/);
        if (rangeMatch) {
            priceMin = Number(rangeMatch[1]);
            priceMax = Number(rangeMatch[2]);
            if (priceMin !== null && priceMax !== null && priceMin > priceMax) {
                [priceMin, priceMax] = [priceMax, priceMin];
            }
        } else {
            // xxx元以上
            const aboveMatch = userQuery.match(/(\d+\.?\d*)\s*元?\s*以上/);
            if (aboveMatch) priceMin = Number(aboveMatch[1]);
            // xxx元以下
            const belowMatch = userQuery.match(/(\d+\.?\d*)\s*元?\s*以下/);
            if (belowMatch) priceMax = Number(belowMatch[1]);
            // xxx元左右
            const aboutMatch = userQuery.match(/(\d+\.?\d*)\s*元?\s*左右/);
            if (aboutMatch) {
                const val = Number(aboutMatch[1]);
                priceMin = val * 0.9;
                priceMax = val * 1.1;
            }
        }

        // 解析排序
        if (/价格.*(降|从高到低|高到低)/.test(userQuery)) {
            sort = 'price';
            order = 'desc';
        } else if (/价格.*(升|从低到高|低到高)/.test(userQuery)) {
            sort = 'price';
            order = 'asc';
        } else if (/销量/.test(userQuery)) {
            sort = 'sales';
            order = 'desc';
        }

        // 清洗关键词，去除数字、元、价格等无用词
        keywords = keywords
            .replace(/\d+\.?\d*\s*元?\s*(以上|以下|左右|到|~|-)?/g, '')
            .replace(/价格|品牌|商品|排序|低到高|从低到高|高到低|从高到低|所有|全部|在|的|了|和|跟/g, '')
            .trim();
        if (!keywords) keywords = userQuery;

        return {
            keywords,
            category: '',
            sort,
            order,
            priceMin,
            priceMax
        };
    }

    // ================= USE_LLM = true：调用硅基大模型模式 =================
    const prompt = `
你是一个电商搜索助手。用户输入：“${userQuery}”。
解析用户搜索意图，输出严格JSON，不要多余文字。
重要：价格必须使用用户原文完整数字，例如“5000到8000”，priceMin写5000，priceMax写8000，严禁写成5、8。
字段说明：
- keywords：核心搜索关键词，剔除价格数字（例如“手机”）
- category：商品分类，没有则为空字符串
- sort：排序字段，可选值：price / sales / comment，不需要排序则填空字符串
- order：排序方向，可选值：asc / desc，不需要排序则填空字符串
- priceMin：最低价格数字（数值类型，完整原始数字，不要截断），没有则填 null
- priceMax：最高价格数字（数值类型，完整原始数字，不要截断），没有则填 null
示例1：用户“小米5000到8000元手机”
{"keywords":"小米手机","category":"","sort":"","order":"","priceMin":5000,"priceMax":8000}
示例2：用户“价格降序的耳机”
{"keywords":"耳机","category":"","sort":"price","order":"desc","priceMin":null,"priceMax":null}
只返回JSON，不要解释、不要markdown、不要\`\`\`标记。
重要约束：
1.keywords必须剔除价格、数字、元、到等价格相关词汇；
2.用户没有明确提出排序需求时，sort和order必须返回空字符串，严禁自行添加price/asc/desc。
硬性强制规则：
1.输出必须是完整合法JSON对象，所有键值对之间必须写逗号，不能遗漏逗号；
2.所有字符串字段引号成对闭合，禁止截断、少引号；
3.priceMin、priceMax输出数字类型，不要字符串；
4.禁止输出任何多余文字、注释、markdown标记。
只要输出残缺JSON就视为错误。
`;

    try {
        const response = await axios.post(
            'https://api.siliconflow.cn/v1/chat/completions',
            {
                model: 'Qwen/Qwen2.5-7B-Instruct',
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.0,
                max_tokens: 256, // 调高最大输出token，防止输出半截截断
                stop:[] // 禁止自定义停止符，避免中途停止输出
            },
            {
                headers: {
                    Authorization: `Bearer ${process.env.SILICONFLOW_API_KEY}`,
                    'Content-Type': 'application/json'
                },
                timeout: 8000,
            }
        );
        // --------新增防御判断--------
        if (!response.data?.choices || response.data.choices.length === 0) {
            throw new Error('LLM返回choices数组为空');
        }
        let content = response.data.choices[0].message.content;
        // console.log('硅基返回原始内容：', content);
        // console.log('content长度：', content.length);

        content = content.replace(/```(?:json)?\s*/g, '').replace(/```/g, '');
        content = content.trim();
        if(!content){
            throw new Error('LLM返回内容为空');
        }

        let parsed;
        let jsonOk = true;
        try {
            parsed = JSON.parse(content);
        } catch (parseErr) {
            // 优先匹配完整 {}；如果没有闭合}，就匹配从 { 一直到文本末尾全部内容
            let jsonMatch = content.match(/\{[\s\S]*?\}/);
            if(!jsonMatch){
                jsonMatch = content.match(/\{[\s\S]*$/);
            }
            if (jsonMatch) {
                let rawJsonStr = jsonMatch[0];
                // 如果结尾不是}，手动补闭合大括号
                if(!rawJsonStr.trim().endsWith('}')){
                    rawJsonStr += "}";
                }
                try {
                    parsed = JSON.parse(rawJsonStr);
                } catch (innerParseErr) {
                    // 补完}依旧解析失败，彻底放弃
                    jsonOk = false;
                }
            } else {
                jsonOk = false;
            }
        }
        if (!jsonOk) {
            throw new Error('无法提取有效 JSON');
        }


        // ✅价格不从大模型拿，直接解析用户原始输入
        let realPriceMin = null;
        let realPriceMax = null;
        const rangeReg = /(\d+\.?\d*)\s*元?\s*(?:到|~|-)\s*元?\s*(\d+\.?\d*)/;
        const rangeRes = userQuery.match(rangeReg);

        if (rangeRes) {
            realPriceMin = Number(rangeRes[1]);
            realPriceMax = Number(rangeRes[2]);
        }

        // 交换颠倒区间
        if (realPriceMin !== null && realPriceMax !== null && realPriceMin > realPriceMax) {
            [realPriceMin, realPriceMax] = [realPriceMax, realPriceMin];
        }

        // 强制二次清洗keywords，去掉无用词 品牌、商品
        let cleanKeywords = parsed.keywords || userQuery;
        cleanKeywords = cleanKeywords
            .replace(/\d+\.?\d*\s*元?\s*(以上|以下|左右|到|~|-)?/g, '')
            .replace(/价格|品牌|商品|排序|低到高|从低到高|高到低|从高到低|所有|全部|在|的|了|和|跟/g, '')
            .trim();
        if (!cleanKeywords) cleanKeywords = userQuery;


        // 禁止模型私自添加排序：原始query不存在排序词，则清空sort/order
        const hasSortWord = /价格.*(升|降|从高到低|从低到高|销量)/.test(userQuery);
        if(!hasSortWord){
            parsed.sort = ''
            parsed.order = ''
        }
        return {
            keywords: cleanKeywords,
            category: parsed.category || '',
            sort: parsed.sort || '',
            order: parsed.order || '',
            priceMin: realPriceMin,
            priceMax: realPriceMax
        };

    } catch (err) {

        // 判断是否为超时错误
        if(err.code === 'ECONNABORTED'){
            console.error('⚠️大模型请求timeout超时，直接切换本地正则解析降级');
        }else{
            console.error('⚠️硅基调用或解析异常：', err.response?.data || err.message);
        }
        // console.error('硅基调用或解析异常：', err.response?.data || err.message);
        // -------- 大模型失败兜底分支 --------
        let priceMin = null;
        let priceMax = null;
        let sort = '';
        let order = '';
        let keywords = userQuery;

        const rangeMatch = userQuery.match(/(\d+\.?\d*)\s*元?\s*(?:到|~|-)\s*元?\s*(\d+\.?\d*)/);
        if (rangeMatch) {
            priceMin = Number(rangeMatch[1]);
            priceMax = Number(rangeMatch[2]);
        } else {
            const aboveMatch = userQuery.match(/(\d+\.?\d*)\s*元?\s*以上/);
            if (aboveMatch) priceMin = Number(aboveMatch[1]);

            const belowMatch = userQuery.match(/(\d+\.?\d*)\s*元?\s*以下/);
            if (belowMatch) priceMax = Number(belowMatch[1]);

            const aboutMatch = userQuery.match(/(\d+\.?\d*)\s*元?\s*左右/);
            if (aboutMatch) {
                const val = Number(aboutMatch[1]);
                priceMin = val * 0.9;
                priceMax = val * 1.1;
            }
        }

        // 排序解析
        if (/价格.*(降|从高到低|高到低)/.test(userQuery)) {
            sort = 'price';
            order = 'desc';
        } else if (/价格.*(升|从低到高|低到高)/.test(userQuery)) {
            sort = 'price';
            order = 'asc';
        } else if (/销量/.test(userQuery)) {
            sort = 'sales';
            order = 'desc';
        }

        // 清洗关键词，剔除无意义词
        keywords = keywords
            .replace(/\d+\.?\d*\s*元?\s*(以上|以下|左右|到|~|-)?/g, '')
            .replace(/\d+/g, '')
            .replace(/(价格|排序|低到高|从低到高|高到低|从高到低|所有|全部|在|的|了|和|跟)/g, '') // 新增这一行！
            .trim();
        // if (!keywords) keywords = userQuery;
        if (!keywords) keywords = userQuery.replace(/\d+\.?\d*\s*元/g, '').trim();
        return {
            keywords,
            category: '',
            sort,
            order,
            priceMin,
            priceMax
        };
    }
}

// ==========改造后的搜索接口：内存过滤，适配versions嵌套价格============
app.post('/api/search', async (req, res) => {
    try {
        const { query } = req.body
        const parsed = await rewriteQuery(query)
        console.log('语义解析结果：', parsed)

        // 使用缓存的全量商品
        let list = [...cachedProducts];

        // 1.关键词过滤：商品name包含关键词（不区分大小写）
        if(parsed.keywords){
            const kw = parsed.keywords.toLowerCase()
            list = list.filter(item => item.name && item.name.toLowerCase().includes(kw))
        }

        // 2.价格过滤：兼容两种格式：有versions数组 / 顶层直接price
        if(parsed.priceMin !== null || parsed.priceMax !== null){
            list = list.filter(goods=>{
                // 分支A：存在versions版本数组（手机类）
                if(goods.versions && Array.isArray(goods.versions)){
                    return goods.versions.some(ver=>{
                        let ok = true
                        if(parsed.priceMin !== null) ok = ok && ver.price >= parsed.priceMin
                        if(parsed.priceMax !== null) ok = ok && ver.price <= parsed.priceMax
                        return ok
                    })
                }else{
                    // 分支B：无versions，取顶层price（电脑、配件等）
                    const p = goods.price
                    let ok = true
                    if(parsed.priceMin !== null) ok = ok && p >= parsed.priceMin
                    if(parsed.priceMax !== null) ok = ok && p <= parsed.priceMax
                    return ok
                }
            })
        }

        // 3.排序逻辑：
        // 有versions取第一个版本price；无versions取顶层price；sales取顶层sales
        if(parsed.sort && parsed.order){
            list.sort((a,b)=>{
                if(parsed.sort === 'price'){
                    let pa, pb
                    if(a.versions && Array.isArray(a.versions) && a.versions[0]){
                        pa = Number(a.versions[0].price || 0);
                    }else{
                        pa = Number(a.price || 0);
                    }
                    if(b.versions && Array.isArray(b.versions) && b.versions[0]){
                        pb = Number(b.versions[0].price || 0);
                    }else{
                        pb = Number(b.price || 0);
                    }
                    return parsed.order === 'asc' ? pa - pb : pb - pa;
                }else if(parsed.sort === 'sales'){
                    const sa = Number(a.sales || 0);
                    const sb = Number(b.sales || 0);
                    return parsed.order === 'asc' ? sa - sb : sb - sa;
                }
                return 0;
            })
        }

        res.json(list)
    } catch (err) {
        console.error('/api/search异常', err)
        res.status(500).json([])
    }
})
// 启动服务
app.listen(PORT, () => {
    console.log(`Backend running at http://localhost:${PORT}`)
})


// import express from 'express';
// import cors from 'cors';
// import axios from 'axios';
// import dotenv from 'dotenv';

// dotenv.config();

// const app = express();
// app.use(cors());
// app.use(express.json());

// const PORT = 3001; // 后端服务端口

// // ==================== 环境变量检查 ====================
// if (!process.env.SILICONFLOW_API_KEY) {
//   console.error('❌ 错误: 环境变量 SILICONFLOW_API_KEY 未设置，请检查 .env 文件');
//   process.exit(1); // 强制退出，避免无 LLM 能力时意外运行
// }

// // ==================== 日志级别控制 ====================
// const LOG_LEVEL = process.env.LOG_LEVEL || 'info'; // debug | info | error
// function logDebug(...args) {
//   if (LOG_LEVEL === 'debug') console.log('[DEBUG]', ...args);
// }
// function logInfo(...args) {
//   if (['debug', 'info'].includes(LOG_LEVEL)) console.log('[INFO]', ...args);
// }
// function logError(...args) {
//   console.error('[ERROR]', ...args);
// }

// // ==================== 商品数据缓存（带重试） ====================
// let cachedProducts = [];
// let cacheReady = false;

// async function fetchAllProducts(retries = 5, delay = 1000) {
//   for (let i = 0; i < retries; i++) {
//     try {
//       const res = await axios.get('http://localhost:3000/products', { timeout: 5000 });
//       cachedProducts = res.data;
//       cacheReady = true;
//       logInfo(`✅ 商品缓存加载成功，共 ${cachedProducts.length} 条`);
//       return;
//     } catch (err) {
//       logError(`⚠️ 拉取商品数据失败 (尝试 ${i + 1}/${retries}):`, err.message);
//       if (i < retries - 1) {
//         await new Promise(resolve => setTimeout(resolve, delay * (i + 1))); // 指数退避
//       }
//     }
//   }
//   logError('❌ 商品缓存加载失败，服务将无法正常搜索');
//   process.exit(1); // 缓存必须成功，否则服务无意义
// }

// // 启动时强制等待缓存加载成功
// await fetchAllProducts();

// // 每 30 秒刷新缓存（刷新失败不影响已有缓存）
// setInterval(async () => {
//   try {
//     await fetchAllProducts(1, 0); // 只尝试一次，不阻塞
//   } catch (_) {}
// }, 30000);

// // ==================== LLM 开关 ====================
// const USE_LLM = true; // true开启硅基大模型，false完全关闭，只用本地正则

// // ==================== 意图解析函数 ====================
// async function rewriteQuery(userQuery) {
//   // -------- 关闭大模型：纯正则模式 --------
//   if (!USE_LLM) {
//     return parseWithRegex(userQuery);
//   }

//   // -------- 大模型模式 --------
//   const prompt = `
// 你是一个电商搜索助手。用户输入：“${userQuery}”。
// 解析用户搜索意图，输出严格JSON，不要多余文字。
// 字段说明：
// - keywords：核心搜索关键词，剔除价格数字和“元”字，但保留其他描述性词汇
// - category：商品分类，没有则为空字符串
// - sort：排序字段，可选值：price / sales / comment，不需要排序则填空字符串
// - order：排序方向，可选值：asc / desc，不需要排序则填空字符串
// - priceMin：最低价格数字（数值类型），没有则填 null
// - priceMax：最高价格数字（数值类型），没有则填 null
// 示例1：用户“小米5000到8000元手机”
// {"keywords":"小米手机","category":"","sort":"","order":"","priceMin":5000,"priceMax":8000}
// 示例2：用户“价格降序的耳机”
// {"keywords":"耳机","category":"","sort":"price","order":"desc","priceMin":null,"priceMax":null}
// 重要约束：
// 1. keywords 必须剔除价格、数字、“元”等价格相关词汇，但保留品牌、型号、形容词等；
// 2. 用户没有明确提出排序需求时，sort 和 order 必须返回空字符串；
// 3. 输出必须是完整的合法 JSON 对象，所有键值对之间用逗号分隔，字符串引号闭合。
// 只返回JSON，不要解释、不要markdown、不要\`\`\`标记。
// `;

//   try {
//     const response = await axios.post(
//       'https://api.siliconflow.cn/v1/chat/completions',
//       {
//         model: 'Qwen/Qwen2.5-7B-Instruct',
//         messages: [{ role: 'user', content: prompt }],
//         temperature: 0.0,
//         max_tokens: 256,
//         // 如果 API 支持 response_format，可启用下面这行（实测硅基可能不支持，保留注释）
//         // response_format: { type: "json_object" },
//       },
//       {
//         headers: {
//           Authorization: `Bearer ${process.env.SILICONFLOW_API_KEY}`,
//           'Content-Type': 'application/json',
//         },
//         timeout: 8000,
//       }
//     );

//     if (!response.data?.choices?.length) {
//       throw new Error('LLM返回choices为空');
//     }

//     let content = response.data.choices[0].message.content;
//     logDebug('硅基返回原始内容：', content);

//     // 去除 markdown 标记
//     content = content.replace(/```(?:json)?\s*/g, '').replace(/```/g, '').trim();
//     if (!content) throw new Error('LLM返回内容为空');

//     let parsed;
//     let jsonOk = true;
//     try {
//       parsed = JSON.parse(content);
//     } catch (parseErr) {
//       // 尝试提取 { ... } 并补全
//       let jsonMatch = content.match(/\{[\s\S]*?\}/);
//       if (!jsonMatch) jsonMatch = content.match(/\{[\s\S]*$/);
//       if (jsonMatch) {
//         let rawJsonStr = jsonMatch[0];
//         if (!rawJsonStr.trim().endsWith('}')) rawJsonStr += '}';
//         try {
//           parsed = JSON.parse(rawJsonStr);
//         } catch (_) {
//           jsonOk = false;
//         }
//       } else {
//         jsonOk = false;
//       }
//     }

//     if (!jsonOk) {
//       throw new Error('无法提取有效 JSON');
//     }

//     // ===== 价格不从大模型取，直接用正则从原始输入提取 =====
//     let realPriceMin = null;
//     let realPriceMax = null;
//     const rangeReg = /(\d+\.?\d*)\s*元?\s*(?:到|~|-)\s*元?\s*(\d+\.?\d*)/;
//     const rangeRes = userQuery.match(rangeReg);
//     if (rangeRes) {
//       realPriceMin = Number(rangeRes[1]);
//       realPriceMax = Number(rangeRes[2]);
//       if (realPriceMin > realPriceMax) {
//         [realPriceMin, realPriceMax] = [realPriceMax, realPriceMin];
//       }
//     }

//     // ===== 二次清洗关键词：只删除数字和“元”等价格标记，保留其他词汇 =====
//     let cleanKeywords = parsed.keywords || userQuery;
//     cleanKeywords = cleanKeywords
//       .replace(/\d+\.?\d*\s*元?\s*(以上|以下|左右|到|~|-)?/g, '') // 移除价格数字及单位
//       .replace(/\d+/g, '') // 移除剩余数字（如型号中的数字可能被误删，但保留品牌型号整体更好）
//       .trim();
//     // 如果清洗后为空，则回退到原查询（但去除价格词）
//     if (!cleanKeywords) {
//       cleanKeywords = userQuery.replace(/\d+\.?\d*\s*元/g, '').trim();
//     }

//     // ===== 禁止模型私自添加排序 =====
//     const hasSortWord = /价格.*(升|降|从高到低|从低到高|销量)/.test(userQuery);
//     if (!hasSortWord) {
//       parsed.sort = '';
//       parsed.order = '';
//     }

//     return {
//       keywords: cleanKeywords,
//       category: parsed.category || '',
//       sort: parsed.sort || '',
//       order: parsed.order || '',
//       priceMin: realPriceMin,
//       priceMax: realPriceMax,
//     };
//   } catch (err) {
//     if (err.code === 'ECONNABORTED') {
//       logError('⚠️ 大模型请求超时，降级到正则模式');
//     } else {
//       logError('⚠️ 大模型调用或解析异常：', err.response?.data || err.message);
//     }
//     // 降级到正则解析
//     return parseWithRegex(userQuery);
//   }
// }

// // ==================== 正则解析（兜底+纯正则模式） ====================
// function parseWithRegex(userQuery) {
//   let priceMin = null;
//   let priceMax = null;
//   let sort = '';
//   let order = '';
//   let keywords = userQuery;

//   // 区间价格
//   const rangeMatch = userQuery.match(/(\d+\.?\d*)\s*元?\s*(?:到|~|-)\s*元?\s*(\d+\.?\d*)/);
//   if (rangeMatch) {
//     priceMin = Number(rangeMatch[1]);
//     priceMax = Number(rangeMatch[2]);
//     if (priceMin > priceMax) [priceMin, priceMax] = [priceMax, priceMin];
//   } else {
//     const aboveMatch = userQuery.match(/(\d+\.?\d*)\s*元?\s*以上/);
//     if (aboveMatch) priceMin = Number(aboveMatch[1]);
//     const belowMatch = userQuery.match(/(\d+\.?\d*)\s*元?\s*以下/);
//     if (belowMatch) priceMax = Number(belowMatch[1]);
//     const aboutMatch = userQuery.match(/(\d+\.?\d*)\s*元?\s*左右/);
//     if (aboutMatch) {
//       const val = Number(aboutMatch[1]);
//       priceMin = val * 0.9;
//       priceMax = val * 1.1;
//     }
//   }

//   // 排序解析
//   if (/价格.*(降|从高到低|高到低)/.test(userQuery)) {
//     sort = 'price';
//     order = 'desc';
//   } else if (/价格.*(升|从低到高|低到高)/.test(userQuery)) {
//     sort = 'price';
//     order = 'asc';
//   } else if (/销量/.test(userQuery)) {
//     sort = 'sales';
//     order = 'desc';
//   }

//   // 关键词清洗：只删除数字和价格单位，保留其他词汇
//   keywords = keywords
//     .replace(/\d+\.?\d*\s*元?\s*(以上|以下|左右|到|~|-)?/g, '')
//     .replace(/\d+/g, '') // 移除所有数字（如需保留型号数字可调整）
//     .trim();
//   if (!keywords) keywords = userQuery.replace(/\d+\.?\d*\s*元/g, '').trim();

//   return { keywords, category: '', sort, order, priceMin, priceMax };
// }

// // 新增GET接口，适配浏览器直接访问 /api/search?q=xxx
// app.get('/api/search', async (req, res) => {
//   try {
//     const { q, limit = 20, offset = 0 } = req.query;
//     // 复用POST逻辑，把参数塞到req.body格式
//     req.body = {
//       query: q,
//       limit,
//       offset
//     };
//     await app._router.handle(req, res);
//   } catch (err) {
//     logError('/api/search GET异常：', err);
//     res.status(500).json({ error: '服务器内部错误' });
//   }
// });

// // ==================== 搜索接口（支持分页） ====================
// app.post('/api/search', async (req, res) => {
//   try {
//     const { query, limit = 20, offset = 0 } = req.body;
//     // 限制分页参数范围
//     const pageSize = Math.min(Math.max(parseInt(limit) || 20, 1), 100);
//     const pageOffset = Math.max(parseInt(offset) || 0, 0);

//     if (!query || typeof query !== 'string') {
//       return res.status(400).json({ error: '查询参数 query 必须为非空字符串' });
//     }

//     const parsed = await rewriteQuery(query);
//     logDebug('语义解析结果：', parsed);

//     let list = [...cachedProducts];

//     // 1. 关键词过滤
//     if (parsed.keywords) {
//       const kw = parsed.keywords.toLowerCase();
//       list = list.filter(item => item.name && item.name.toLowerCase().includes(kw));
//     }

//     // 2. 价格过滤（兼容 versions 和顶层 price）
//     if (parsed.priceMin !== null || parsed.priceMax !== null) {
//       list = list.filter(goods => {
//         if (goods.versions && Array.isArray(goods.versions)) {
//           return goods.versions.some(ver => {
//             let ok = true;
//             if (parsed.priceMin !== null) ok = ok && ver.price >= parsed.priceMin;
//             if (parsed.priceMax !== null) ok = ok && ver.price <= parsed.priceMax;
//             return ok;
//           });
//         } else {
//           const p = goods.price;
//           let ok = true;
//           if (parsed.priceMin !== null) ok = ok && p >= parsed.priceMin;
//           if (parsed.priceMax !== null) ok = ok && p <= parsed.priceMax;
//           return ok;
//         }
//       });
//     }

//     // 3. 排序
//     if (parsed.sort && parsed.order) {
//       list.sort((a, b) => {
//         if (parsed.sort === 'price') {
//           let pa = a.versions?.[0]?.price ?? a.price ?? 0;
//           let pb = b.versions?.[0]?.price ?? b.price ?? 0;
//           return parsed.order === 'asc' ? pa - pb : pb - pa;
//         } else if (parsed.sort === 'sales') {
//           return parsed.order === 'asc' ? (a.sales || 0) - (b.sales || 0) : (b.sales || 0) - (a.sales || 0);
//         }
//         return 0;
//       });
//     }

//     // 4. 分页
//     const total = list.length;
//     const paginated = list.slice(pageOffset, pageOffset + pageSize);

//     res.json({
//       items: paginated,
//       total,
//       limit: pageSize,
//       offset: pageOffset,
//       hasMore: pageOffset + pageSize < total,
//     });
//   } catch (err) {
//     logError('/api/search 异常：', err);
//     res.status(500).json({ error: '服务器内部错误' });
//   }
// });

// // ==================== 启动服务 ====================
// app.listen(PORT, () => {
//   logInfo(`🚀 后端服务已启动，监听端口 ${PORT}`);
//   logInfo(`📦 商品缓存已就绪，共 ${cachedProducts.length} 条数据`);
// });