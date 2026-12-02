import { Button, Modal } from 'antd';

import { DEFAULT_SESSION } from './auth';
import type { AuthSession } from './types';

interface AuthModalProps {
  open: boolean;
  onCancel: () => void;
  onSuccess: (session: AuthSession) => void;
}

export function AuthModal({ open, onCancel, onSuccess }: AuthModalProps) {
  return (
    <Modal open={open} title="使用演示账号" footer={null} onCancel={onCancel} centered>
      <p>本地演示使用共享账号。申请时请填写测试用的联系信息。</p>
      <Button type="primary" onClick={() => onSuccess(DEFAULT_SESSION)}>进入演示</Button>
    </Modal>
  );
}
