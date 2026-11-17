import { Minus, Plus } from 'lucide-react';
import { ButtonHTMLAttributes, FC } from 'react';

import { Button } from '../';

type QuantitiesButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  isIncrement?: boolean;
};

export const QuantitiesButton: FC<QuantitiesButtonProps> = ({ isIncrement = true, ...props }) => {
  return (
    <Button
      className="size-6 p-0 rounded-md border border-secondary bg-white text-secondary-foreground"
      variant="custom"
      {...props}
    >
      {isIncrement ? <Plus className="size-4" /> : <Minus className="size-4" />}
    </Button>
  );
};

export default QuantitiesButton;
