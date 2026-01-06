import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { DragHandle } from './DragHandle';
import { DiscountInput } from './DiscountInput';
import { SelectedVariant } from '@/types/product';

interface VariantItemProps {
  variant: SelectedVariant;
  productId: string;
  onDiscountChange: (
    productId: string,
    variantId: number,
    discount: number | undefined,
    type: 'flat' | 'percentage'
  ) => void;
}

export const VariantItem = ({
  variant,
  productId,
  onDiscountChange,
}: VariantItemProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `variant-${productId}-${variant.id}`,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`variant-row flex items-center gap-4 animate-fade-in ${
        isDragging ? 'opacity-50 shadow-lg' : ''
      }`}
    >
      <DragHandle listeners={listeners} attributes={attributes} />
      
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">
          {variant.title}
        </p>
      </div>
      
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span>${variant.price}</span>
      </div>
      
      <DiscountInput
        discount={variant.discount}
        discountType={variant.discountType}
        onDiscountChange={(discount, type) =>
          onDiscountChange(productId, variant.id, discount, type)
        }
        showAddButton={false}
      />
    </div>
  );
};
