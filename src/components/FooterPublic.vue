<template>
  <div class="site-footer">
    <div class="container">
      <!-- 服务承诺5项 -->
      <div class="footer-service">
        <ul class="service-list">
          <li><a href="#">🔧预约维修服务</a></li>
          <li><a href="#">↻7天无理由退货</a></li>
          <li><a href="#">⟳15天免费换货</a></li>
          <li><a href="#">🎁满69包邮</a></li>
          <li><a href="#">📍1100余家售后网点</a></li>
        </ul>
      </div>

      <div class="footer-row">
        <div class="placeholder-block"></div>
        <div class="footer-links">
          <div class="footer-col">
            <dt>选购指南</dt>
            <dd><a href="#">手机</a></dd>
            <dd><a href="#">电视</a></dd>
            <dd><a href="#">笔记本</a></dd>
            <dd><a href="#">平板</a></dd>
            <dd><a href="#">穿戴</a></dd>
            <dd><a href="#">耳机</a></dd>
            <dd><a href="#">家电</a></dd>
            <dd><a href="#">路由器</a></dd>
            <dd><a href="#">音箱</a></dd>
            <dd><a href="#">配件</a></dd>
          </div>
          <div class="footer-col">
            <dt>服务中心</dt>
            <dd><a href="#">申请售后</a></dd>
            <dd><a href="#">服务政策</a></dd>
            <dd><a href="#">服务价格</a></dd>
            <dd><a href="#">订单查询</a></dd>
            <dd><a href="#">以旧换新</a></dd>
            <dd><a href="#">保障服务</a></dd>
            <dd><a href="#">防伪查询</a></dd>
            <dd><a href="#">F码通道</a></dd>
          </div>
          <div class="footer-col">
            <dt>线下门店</dt>
            <dd><a href="#">小米之家</a></dd>
            <dd><a href="#">服务网点</a></dd>
            <dd><a href="#">授权体验店/专区</a></dd>
          </div>
          <div class="footer-col">
            <dt>关于小米</dt>
            <dd><a href="#">了解小米</a></dd>
            <dd><a href="#">加入小米</a></dd>
            <dd><a href="#">投资者关系</a></dd>
            <dd><a href="#">ESG与可持续发展</a></dd>
            <dd><a href="#">廉洁举报</a></dd>
            <dd><a href="#">公益基金会</a></dd>
            <dd><a href="#">小米高校合作</a></dd>
          </div>
          <div class="footer-col">
            <dt>关注我们</dt>
            <dd><a href="#">新浪微博</a></dd>
            <dd><a href="#">官方微信</a></dd>
            <dd><a href="#">联系我们</a></dd>
          </div>
          <div class="footer-contact">
            <div class="contact-phone">950816</div>
            <div class="contact-time">8:00-18:00（仅收市话费）</div>
            <a href="#" class="contact-btn">人工客服</a>
            <div class="contact-phone" style="margin-top: 8px">950818</div>
            <div class="contact-time">8:00-18:00（仅收市话费）</div>
            <div class="contact-other">
              手机适用于：Xiaomi MIX Fold系列、MIX Flip系列、Xiaomi Ultra系列、Xiaomi Pro Max系列<br />
              电视适用于：98寸、100寸以上大电视系列
            </div>
            <a href="#" class="contact-btn">人工客服</a>
          </div>
        </div>
      </div>
    </div>
    <div class="footer-copyright">
      <div class="container">
        <p>小米公司版权所有 Copyright © 2026 Xiaomi All Rights Reserved | 京ICP备10046444号</p>
        <p>小米商城 | 小米澎湃OS | 小米隐私政策 | 营业执照 | 增值电信业务经营许可证</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.container {
  width: 1226px;
  margin: 0 auto;
}
.site-footer {
  background: #fff;
  margin-top: 40px;
  border-top: 1px solid #e0e0e0;
}
.footer-service {
  border-bottom: 1px solid #e0e0e0;
  padding: 27px 0;
}
.service-list {
  display: flex;
  justify-content: space-between;
  width: 100%;
}
.service-list li {
  flex: 1;
  text-align: center;
  border-left: 1px solid #e0e0e0;
  font-size: 16px;
  line-height: 24px;
}
.service-list li:first-child {
  border-left: none;
}
.service-list li a {
  color: #616161;
}
.service-list li a:hover {
  color: #ff6700;
}
.footer-row {
  display: flex;
  align-items: flex-start;
  gap: 0;
}
.placeholder-block {
  width: 160px;
  height: 50px;
  background-color: #fff;
  flex-shrink: 0;
}
.footer-links {
  flex: 1;
  padding: 40px 0 20px;
  border-bottom: 1px solid #e0e0e0;
  overflow: hidden;
}

:deep(.footer-col) {
  float: left;
  width: 160px;
  text-align: center;
  margin: 0;
}
:deep(.footer-col dt) {
  font-size: 14px;
  line-height: 1.25;
  font-weight: 700;
  text-align: left;
  color: #333;
}
:deep(.footer-col dd) {
  text-align: left;
}
:deep(.footer-col dd a) {
  color: #757575;
  font-size: 12px;
}
:deep(.footer-col dd a:hover) {
  color: #ff6700;
}
:deep(.footer-contact) {
  float: right;
  width: 245.37px;
  box-sizing: border-box;
  text-align: center;
  border-left: 1px solid #e0e0e0;
  color: #616161;
}
:deep(.contact-phone) {
  font-size: 22px;
  color: #ff6700;
  line-height: 1;
  margin-bottom: 5px;
}
:deep(.contact-time) {
  font-size: 12px;
  color: #757575;
  margin-bottom: 15px;
}
:deep(.contact-btn) {
  display: inline-block;
  width: 118px;
  height: 28px;
  border: 1px solid #ff6700;
  background: #fff;
  color: #ff6700;
  text-align: center;
  line-height: 26px;
  font-size: 12px;
  border-radius: 2px;
  margin: 10px 0 12px;
}
:deep(.contact-btn:hover) {
  background: #ff6700;
  color: #fff;
}
:deep(.contact-other) {
  font-size: 12px;
  color: #757575;
  text-align: left;
  border-top: 1px dashed #eee;
  padding-top: 12px;
  margin-top: 8px;
  margin-left: 48px;
}
.footer-copyright {
  padding: 30px 0;
  text-align: center;
  color: #757575;
  font-size: 12px;
  background: #fafafa;
}
.footer-copyright p {
  margin: 5px 0;
}
</style>
