import { InstructorMdCard } from '@/entities';
import { Typography } from '@/shared/ui';

import { DrawerCardProfile } from '../common/drawerCardProfile';

export function FindInstructorByProfiles() {
  return (
    <div>
      <div className="px-[25px]">
        <Typography className="mb-[15px] text-center" color="foreground" variant="p" weight="light">
          Профили
        </Typography>

        <div className="flex flex-col gap-[15px]">
          {/* здесь должен быть map */}
          <DrawerCardProfile>
            <InstructorMdCard
              category="А"
              description="loren ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua."
              experienceInMonths={60}
              imageUrl="https://cataas.com/cat"
              name="Иван Иванов"
              numberReviews={25}
              rating={4.8}
              sports={['Сноуборд']}
            />
          </DrawerCardProfile>

          <DrawerCardProfile>
            <InstructorMdCard
              category="А"
              description="loren ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua."
              experienceInMonths={60}
              imageUrl="https://cataas.com/cat"
              name="Иван Иванов"
              numberReviews={25}
              rating={4.8}
              sports={['Сноуборд']}
            />
          </DrawerCardProfile>

          <DrawerCardProfile>
            <InstructorMdCard
              category="А"
              description="loren ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua."
              experienceInMonths={60}
              imageUrl="https://cataas.com/cat"
              name="Иван Иванов"
              numberReviews={25}
              rating={4.8}
              sports={['Сноуборд']}
            />
          </DrawerCardProfile>
        </div>
      </div>
    </div>
  );
}
