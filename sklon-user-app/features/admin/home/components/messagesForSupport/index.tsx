import { FC, HTMLAttributes } from 'react';

import { Typography } from '@/shared/ui';

import { MessageData } from '../../home.types';

type MessagesForSupportProps = HTMLAttributes<HTMLDivElement> & { messages: MessageData[] };

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- messages reserved for future use
export const MessagesForSupport: FC<MessagesForSupportProps> = ({ messages, ...props }) => {
  return (
    <div className="relative mt-8 px-[25px]" {...props}>
      <Typography className="text-center mb-5" color="primary" variant="h2">
        Сообщения поддержки
      </Typography>

      {/* {!messages && (
        <Typography
          className="absolute w-full px-7 top-[15vh] left-1/2 -translate-x-1/2 text-center text-balance"
          color="greyLight"
          variant="h3"
          weight="light"
        >
          На данный момент нет сообщений.
        </Typography>
      )}
      <div className="flex flex-col gap-2.5">
        {messages.length > 0 &&
          messages.map((message, index) => (
            <div key={index}>
              <div className="relative flex gap-3 items-start">
                <Image
                  alt={message.name}
                  className="size-12 shrink-0 rounded-[10px] object-cover"
                  height={75}
                  src={message.urlImage}
                  width={75}
                />

                <div>
                  <Typography className="mb-1" color="primary" variant="p">
                    {message.name} {message.isInstructor && '(инструктор)'}
                  </Typography>
                  <Typography
                    className="line-clamp-1"
                    color="foreground"
                    variant="p"
                    weight="light"
                  >
                    {message.message}
                  </Typography>
                </div>

                <div className="absolute right-0 bottom-0 flex justify-center items-center size-[15px] font-light text-[10px] bg-destructive text-white rounded-full">
                  {message.numberUnreadMessages > 9 ? '9+' : message.numberUnreadMessages}
                </div>

                <Typography
                  className="absolute right-0 top-0"
                  color="foreground"
                  variant="span"
                  weight="light"
                >
                  {message.time}
                </Typography>
              </div>

              {messages.length !== ++index && (
                <div className=" px-[15px]">
                  <div className="w-full bg-secondary rounded-full h-px mt-2.5" />
                </div>
              )}
            </div>
          ))}
            {messages.length !== ++index && (
              <div className=" px-[15px]">
                <div className="w-full bg-secondary rounded-full h-px mt-2.5" />
              </div>
            )}
          </div>
        ))}
      </div> */}
      <Typography
        className="text-center mt-4"
        color="greyLight"
        variant="p"
        weight="light"
      >
        В разработке
      </Typography>
    </div>
  );
};
