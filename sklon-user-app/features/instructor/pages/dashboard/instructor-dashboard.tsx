'use client';

import { useRouter } from 'next/navigation';

import { Button, ErrorMessage, Navbar, Typography } from '@/shared/ui';
import { SpinnerLogo } from '@/shared/ui/spinnerLogo/spinner-logo';

import { UpcomingClassesList } from '../../shared/components/upcoming-classes-list';
import { useUpcomingClasses } from '../../shared/hooks';

export function InstructorDashboard() {
  const router = useRouter();
  const { classes, error, isLoading } = useUpcomingClasses();

  // TODO: Раскомментировать когда будут реализованы чаты
  // const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);
  // useEffect(() => {
  //   const fetchUnreadMessages = async (): Promise<void> => {
  //     try {
  //       const result = await api.chats.getUnread();
  //       if ('data' in result && result.data) {
  //         setUnreadMessagesCount(0);
  //       }
  //     } catch {
  //       setUnreadMessagesCount(2);
  //     }
  //   };
  //   void fetchUnreadMessages();
  // }, []);
  const unreadMessagesCount = 0;

  const handleEditSchedule = (): void => {
    router.push('/instructor/schedule');
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="flex flex-1 flex-col items-center px-4 pt-8 pb-[140px] overflow-hidden">
        <div className="w-full max-w-[380px] flex flex-col flex-1 overflow-hidden">
          <ErrorMessage message={error} />

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <SpinnerLogo className="size-9" />
            </div>
          ) : (
            <>
              <div className="text-center mb-4">
                <Typography color="primary" variant="h2" weight="medium">
                  Предстоящие занятия
                </Typography>
              </div>

              <div className="flex-1 flex flex-col overflow-hidden">
                <UpcomingClassesList cardClickable classes={classes} />
              </div>
            </>
          )}
        </div>
      </div>

      <div className="fixed left-0 right-0 z-40 px-[25px] max-w-maximum mx-auto w-full py-2 bottom-[85px]">
        <Button className="w-full" onClick={handleEditSchedule} size="default" variant="default">
          Редактировать расписание
        </Button>
      </div>

      <Navbar
        numberOfMessages={unreadMessagesCount}
        paths={{
          chat: '/instructor/chat',
          history: '/instructor/history',
          home: '/instructor',
          profile: '/instructor/profile',
        }}
      />
    </div>
  );
}
