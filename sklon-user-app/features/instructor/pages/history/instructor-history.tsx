'use client';

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/shared/shadcn';
import { ErrorMessage, Navbar, Typography } from '@/shared/ui';

import { HistoryClassesList } from '../../shared/components';
import { useHistoryClasses, useUpcomingClasses } from '../../shared/hooks';

export function InstructorHistory() {
  const {
    classes: upcomingClasses,
    error: upcomingError,
    isLoading: upcomingLoading,
  } = useUpcomingClasses(true); // моковые данные
  const { classes: pastClasses, error: pastError, isLoading: pastLoading } =
    useHistoryClasses(true); // моковые данные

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

  const isLoading = upcomingLoading || pastLoading;
  const hasError = upcomingError || pastError || null;

  return (
    <div className="flex min-h-screen flex-col bg-background pb-24">
      <div className="flex flex-1 flex-col items-center justify-center p-4">
        <div className="w-full max-w-maximum flex flex-col flex-1 min-h-0">
          <ErrorMessage message={hasError} />

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Typography color="secondary" variant="p" weight="light">
                Загрузка...
              </Typography>
            </div>
          ) : (
            <>
              <div className="text-center mb-6 pt-4 px-5">
                <Typography color="primary" variant="h2" weight="medium">
                  История занятий
                </Typography>
              </div>

              <div className="mb-6 flex-1 flex flex-col overflow-y-auto min-h-0">
                {upcomingClasses.length > 0 || pastClasses.length > 0 ? (
                  <Accordion
                    className="w-full"
                    defaultValue={upcomingClasses.length > 0 ? ['upcoming'] : undefined}
                    type="multiple"
                  >
                    {upcomingClasses.length > 0 && (
                      <AccordionItem className="border-none" value="upcoming">
                        <AccordionTrigger className="py-3 px-0 hover:no-underline justify-center gap-2">
                          <Typography className="text-center" variant="p" weight="light">
                            Предстоящие занятия
                          </Typography>
                        </AccordionTrigger>
                        <AccordionContent className="pt-4 pb-6 px-4 overflow-visible">
                          <HistoryClassesList classes={upcomingClasses} type="upcoming" />
                        </AccordionContent>
                      </AccordionItem>
                    )}

                    {pastClasses.length > 0 && (
                      <AccordionItem className="border-none" value="past">
                        <AccordionTrigger className="py-3 px-0 hover:no-underline justify-center gap-2">
                          <Typography className="text-center" variant="p" weight="light">
                            Прошедшие занятия
                          </Typography>
                        </AccordionTrigger>
                        <AccordionContent className="pt-4 pb-6 px-4 overflow-visible">
                          <HistoryClassesList classes={pastClasses} type="past" />
                        </AccordionContent>
                      </AccordionItem>
                    )}
                  </Accordion>
                ) : (
                  <div className="flex flex-1 items-center justify-center text-center px-4 py-12">
                    <Typography
                      className="leading-relaxed"
                      color="secondary"
                      variant="p"
                      weight="light"
                    >
                      На данный момент у Вас нет занятий.
                    </Typography>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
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
