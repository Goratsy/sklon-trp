import { useRouter } from 'next/navigation';

import { Button } from '@/shared/ui';

export function ButtonToSchedule() {
  const router = useRouter();

  const handleClick = () => {
    router.push('/admin/schedule');
  };

  return (
    <div className="max-w-maximum w-full fixed bottom-[105px] px-[25px]">
      <Button className="w-full" onClick={handleClick}>
        Расписание
      </Button>
    </div>
  );
}
