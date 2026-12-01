import { useState } from 'react';
import { CreditCard, ShieldCheck } from 'lucide-react';
import Modal from '../common/Modal';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../common/ToastProvider';

export default function PaymentModal({ isOpen, onClose, entityType, entityId, amount, title, onSuccess }) {
  const toast = useToast();
  const [processing, setProcessing] = useState(false);

  const handlePay = async () => {
    setProcessing(true);
    try {
      const { data } = await api.post('/payments/create-order', { entityType, entityId });
      const { payment, order } = data;

      if (order.provider === 'razorpay' && window.Razorpay) {
        const rzp = new window.Razorpay({
          key: order.keyId,
          amount: order.amount,
          currency: order.currency,
          name: 'New Tech Solutions India Limited',
          description: title || 'Healthcare Payment',
          order_id: order.orderId,
          handler: async (resp) => {
            await api.post('/payments/verify', {
              paymentId: payment._id,
              razorpayOrderId: resp.razorpay_order_id,
              razorpayPaymentId: resp.razorpay_payment_id,
              razorpaySignature: resp.razorpay_signature,
            });
            toast.success('Payment verified successfully');
            onSuccess?.();
            onClose();
          },
        });
        rzp.open();
      } else {
        // Test-mode simulator when Razorpay checkout script/keys are not active
        await api.post('/payments/verify', {
          paymentId: payment._id,
          razorpayOrderId: order.orderId,
          razorpayPaymentId: `pay_test_${Date.now()}`,
          razorpaySignature: 'test_mode_verified',
        });
        toast.success(`Test payment of ₹${amount} confirmed`);
        onSuccess?.();
        onClose();
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Payment failed'));
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Complete Payment">
      <div className="space-y-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="text-xs text-slate-500">Payment Summary</div>
          <div className="mt-1 text-base font-semibold text-slate-900">{title || 'Healthcare Service'}</div>
          <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
            <span className="text-sm text-slate-600">Total Payable</span>
            <span className="text-xl font-bold text-teal-700">₹{amount}</span>
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3 text-xs text-blue-800">
          <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            Secured via Razorpay Test Mode / Verified Gateway. Raw card details are never stored on our servers.
          </span>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="button" onClick={handlePay} disabled={processing} className="btn-primary">
            <CreditCard className="h-4 w-4" />
            {processing ? 'Processing...' : `Pay ₹${amount} (Test Mode)`}
          </button>
        </div>
      </div>
    </Modal>
  );
}

