import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface DiscountInputProps {
  discount?: number;
  discountType: 'flat' | 'percentage';
  onDiscountChange: (discount: number | undefined, type: 'flat' | 'percentage') => void;
  showAddButton?: boolean;
}

export const DiscountInput = ({
  discount,
  discountType,
  onDiscountChange,
  showAddButton = true,
}: DiscountInputProps) => {
  const [showInput, setShowInput] = useState(discount !== undefined);

  const handleAddDiscount = () => {
    setShowInput(true);
    onDiscountChange(0, discountType);
  };

  if (!showInput && showAddButton) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={handleAddDiscount}
        className="text-primary border-primary hover:bg-primary/10 h-8 px-3 text-sm font-medium"
      >
        Add Discount
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Input
        type="number"
        value={discount ?? ''}
        onChange={(e) => {
          const value = e.target.value ? Number(e.target.value) : undefined;
          onDiscountChange(value, discountType);
        }}
        placeholder="0"
        className="w-16 h-8 text-center text-sm"
        min={0}
        max={discountType === 'percentage' ? 100 : undefined}
      />
      <Select
        value={discountType}
        onValueChange={(value: 'flat' | 'percentage') => {
          onDiscountChange(discount, value);
        }}
      >
        <SelectTrigger className="w-24 h-8 text-sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="flat">$ Off</SelectItem>
          <SelectItem value="percentage">% Off</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
};
