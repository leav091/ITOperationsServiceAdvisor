import {
  CustomerServiceOutlined,
  LoginOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import { Alert, Button, Empty, Modal, Skeleton } from 'antd';
import { useEffect, useState } from 'react';

import { listProducts } from './api';
import { AuthModal } from './AuthModal';
import { CATEGORY_LABELS } from './categoryLabels';
import { ProductCard } from './ProductCard';
import type { AuthSession, ServiceCategory, Product } from './types';

type CategoryFilter = ServiceCategory | 'all';

const CATEGORY_OPTIONS: Array<{ label: string; value: CategoryFilter }> = [
  { label: '全部', value: 'all' },
  { label: '办公终端', value: 'workstation' },
  { label: '服务器', value: 'server' },
  { label: '网络设备', value: 'network' },
  { label: '安全巡检', value: 'security' },
];

interface HomePageProps {
  session: AuthSession | null;
  initialAuthOpen?: boolean;
  onAuthenticated: (session: AuthSession) => void;
  onLogout: () => void;
  onConsult: () => void;
}

export function HomePage({
  session,
  initialAuthOpen = false,
  onAuthenticated,
  onLogout,
  onConsult,
}: HomePageProps) {
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [authOpen, setAuthOpen] = useState(initialAuthOpen);
  const [consultAfterLogin, setConsultAfterLogin] = useState(initialAuthOpen);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    listProducts(category, controller.signal)
      .then(setProducts)
      .catch((reason) => {
        if (reason instanceof DOMException && reason.name === 'AbortError') return;
        setError(reason instanceof Error ? reason.message : '服务加载失败');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [category, reloadKey]);

  function openAuth(continueToAdvisor = false) {
    setConsultAfterLogin(continueToAdvisor);
    setAuthOpen(true);
  }

  function consult() {
    if (session) {
      onConsult();
      return;
    }
    openAuth(true);
  }

  function authenticated(nextSession: AuthSession) {
    onAuthenticated(nextSession);
    setAuthOpen(false);
    if (consultAfterLogin) onConsult();
    setConsultAfterLogin(false);
  }

  return (
    <div className="page-shell">
      <header className="site-header">
        <div className="site-header__inner">
          <a className="brand" href="/" aria-label="维策首页">
            <span className="brand__mark"><SafetyCertificateOutlined /></span>
            <span><strong>维策</strong><small>企业 IT 运维服务</small></span>
          </a>
          <nav className="site-nav" aria-label="主导航">
            <a className="is-active" href="#products">运维服务</a>
            <a href="#service">服务说明</a>
          </nav>
          <div className="site-actions">
            {session ? (
              <>
                <span className="user-name">{session.user.displayName || session.user.username}</span>
                <Button type="text" onClick={onLogout}>退出</Button>
              </>
            ) : (
              <>
                <Button type="text" icon={<LoginOutlined />} onClick={() => openAuth()}>
                  登录
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="intro-band">
          <h1>让每一次响应，<wbr />都早于停摆。</h1>
          <p>比较企业 IT 运维服务的覆盖范围与响应时效，按设备数量获取报价。</p>
          <div className="intro-band__actions">
            <Button type="primary" href="#products">浏览运维服务</Button>
            <Button type="primary" ghost icon={<CustomerServiceOutlined />} onClick={consult}>
              咨询运维顾问
            </Button>
          </div>
        </section>

        <section className="products-section" id="products">
          <div className="products-heading">
            <div>
              <h2>运维服务</h2>
              <p>按设备类型查看服务范围与参考价格</p>
            </div>
            <span>{loading ? '正在加载' : `共 ${products.length} 项服务`}</span>
          </div>
          <div className="catalog-layout">
            <div className="category-filter" role="group" aria-label="按服务分类筛选">
              {CATEGORY_OPTIONS.map(({ label, value }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={category === value}
                  onClick={() => setCategory(value)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="catalog-results" aria-busy={loading}>
              {error ? (
                <Alert
                  className="products-alert"
                  type="error"
                  showIcon
                  message="服务加载失败"
                  description={error}
                  action={<Button onClick={() => setReloadKey((value) => value + 1)}>重新加载</Button>}
                />
              ) : null}

              {loading ? (
                <div className="product-grid" aria-label="服务加载中">
                  {Array.from({ length: 6 }, (_, index) => (
                    <div className="product-skeleton" key={index}><Skeleton active /></div>
                  ))}
                </div>
              ) : products.length ? (
                <div className="product-grid">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} onView={setSelectedProduct} />
                  ))}
                </div>
              ) : (
                <Empty description="该分类暂无服务" />
              )}
            </div>
          </div>
        </section>

        <section className="service-strip" id="service">
          <div><strong>设备覆盖</strong><span>办公终端、服务器和网络设备</span></div>
          <div><strong>信息清晰</strong><span>查看服务协议与响应时效</span></div>
          <div><strong>顾问协助</strong><span>按预算和需求组合建议</span></div>
        </section>
      </main>

      <footer className="site-footer">演示报价按设备数量与所选响应时效计算。</footer>

      <AuthModal
        open={authOpen}
        onCancel={() => {
          setAuthOpen(false);
          setConsultAfterLogin(false);
        }}
        onSuccess={authenticated}
      />

      <Modal
        open={selectedProduct !== null}
        title={selectedProduct?.name}
        footer={[
          <Button key="close" onClick={() => setSelectedProduct(null)}>关闭</Button>,
          <Button key="consult" type="primary" onClick={consult}>咨询顾问</Button>,
        ]}
        onCancel={() => setSelectedProduct(null)}
        width={620}
      >
        {selectedProduct ? (
          <div className="product-detail">
            <p>{selectedProduct.description}</p>
            <dl>
              <div><dt>服务团队</dt><dd>{selectedProduct.provider}</dd></div>
              <div><dt>服务分类</dt><dd>{CATEGORY_LABELS[selectedProduct.category]}</dd></div>
              <div><dt>适用企业</dt><dd>{selectedProduct.target_group}</dd></div>
              <div><dt>服务费参考</dt><dd>¥{selectedProduct.min_annual_fee.toLocaleString('zh-CN')} 起 / 台 / 年</dd></div>
            </dl>
            <h4>服务内容</h4>
            <ul>{selectedProduct.highlights.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
