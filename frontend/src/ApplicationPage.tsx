import { ArrowLeftOutlined, ToolOutlined } from '@ant-design/icons';
import { Alert, Button, Form, Input } from 'antd';
import { useState } from 'react';

import { ApiError, submitPlanItem } from './api';
import type { AuthSession } from './types';

interface ApplicationPageProps {
  session: AuthSession;
  onBack: () => void;
  onSessionExpired: () => void;
}

export interface ServiceRequest {
  company_name: string;
  contact_name: string;
  contact_phone: string;
}

export function ApplicationPage({ session, onBack, onSessionExpired }: ApplicationPageProps) {
  const params = new URLSearchParams(window.location.search);
  const planId = params.get('plan_id');
  const itemId = params.get('item_id');
  const [submitting, setSubmitting] = useState(false);
  const [requestId, setRequestId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(values: ServiceRequest) {
    if (!planId || !itemId || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const result = await submitPlanItem(session.user.id, planId, itemId, values);
      setRequestId(result.id);
    } catch (reason) {
      if (reason instanceof ApiError && reason.status === 401) {
        onSessionExpired();
        return;
      }
      setError(reason instanceof Error ? reason.message : '提交失败，请稍后重试');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="application-page">
      <header className="advisor-header">
        <div className="brand">
          <span className="brand__mark"><ToolOutlined /></span>
          <span><strong>维策</strong><small>服务申请</small></span>
        </div>
        <Button icon={<ArrowLeftOutlined />} onClick={onBack}>返回顾问</Button>
      </header>

      <main className="application-shell">
        <section className="application-header">
          <div>
            <h1>申请企业 IT 运维服务</h1>
            <p>填写企业和联系人信息，所选方案的设备数量、响应等级和报价将随申请保存。</p>
          </div>
        </section>
        <section className="application-flow">
          {error && <Alert showIcon type="error" message={error} />}
          {requestId ? (
            <Alert showIcon type="success" message="服务申请已提交" description={`申请编号 ${requestId}`} />
          ) : planId && itemId ? (
            <Form<ServiceRequest> layout="vertical" onFinish={submit}>
              <Form.Item label="企业名称" name="company_name" rules={[{ required: true, whitespace: true, max: 120 }]}>
                <Input autoComplete="organization" />
              </Form.Item>
              <Form.Item label="联系人" name="contact_name" rules={[{ required: true, whitespace: true, max: 60 }]}>
                <Input autoComplete="name" />
              </Form.Item>
              <Form.Item label="联系电话" name="contact_phone" rules={[{ required: true, pattern: /^[+()\d\s-]{5,25}$/ }]}>
                <Input type="tel" autoComplete="tel" />
              </Form.Item>
              <Button htmlType="submit" type="primary" loading={submitting}>提交申请</Button>
            </Form>
          ) : (
            <Alert showIcon type="warning" message="请先在顾问页面确认运维方案，然后从方案卡片进入申请页。" />
          )}
        </section>
      </main>
    </div>
  );
}
