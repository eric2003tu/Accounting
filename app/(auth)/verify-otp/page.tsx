import { Suspense } from 'react';
import BrandLoadingScreen from '@/app/components/BrandLoadingScreen';
import { VerifyOtpContent } from './VerifyOtpContent';

export default function VerifyOtpPage() {
  return (
    <Suspense fallback={<BrandLoadingScreen title="Verifying code" />}>
      <VerifyOtpContent />
    </Suspense>
  );
}
