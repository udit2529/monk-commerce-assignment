import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ChevronDown, ChevronUp, Pencil, X } from 'lucide-react';
import { DragHandle } from './DragHandle';
import { DiscountInput } from './DiscountInput';
import { VariantItem } from './VariantItem';
import { SelectedProduct } from '@/types/product';
import { Button } from '@/components/ui/button';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

interface ProductItemProps {
  product: SelectedProduct;
  index: number;
  canRemove: boolean;
  onToggleVariants: (id: string) => void;
  onRemove: (id: string) => void;
  onEdit: (id: string) => void;
  onDiscountChange: (
    productId: string,
    variantId: number | null,
    discount: number | undefined,
    type: 'flat' | 'percentage'
  ) => void;
}

export const ProductItem = ({
  product,
  index,
  canRemove,
  onToggleVariants,
  onRemove,
  onEdit,
  onDiscountChange,
}: ProductItemProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: product.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const hasMultipleVariants = product.variants.length > 1;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`product-card p-4 animate-fade-in ${
        isDragging ? 'opacity-50 shadow-lg z-50' : ''
      }`}
    >
      <div className="flex items-center gap-3">
        <DragHandle listeners={listeners} attributes={attributes} />
        
        <span className="text-sm font-medium text-muted-foreground w-6">
          {index + 1}.
        </span>
        
        <div className="flex-1 flex items-center gap-3 min-w-0">
          {product.image && (
            <img
              src={product.image}
              alt={product.title}
              className="w-10 h-10 rounded-md object-cover border border-border"
            />
          )}
          
          <div className="flex-1 min-w-0 flex items-center gap-2">
            <p className="text-sm font-medium text-foreground truncate">
              {product.title}
            </p>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onEdit(product.id)}
              className="h-7 w-7 text-muted-foreground hover:text-foreground"
            >
              <Pencil className="w-4 h-4" />
            </Button>
          </div>
        </div>
        
        <DiscountInput
          discount={product.discount}
          discountType={product.discountType}
          onDiscountChange={(discount, type) =>
            onDiscountChange(product.id, null, discount, type)
          }
        />
        
        {canRemove && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onRemove(product.id)}
            className="h-7 w-7 text-muted-foreground hover:text-destructive"
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>
      
      {hasMultipleVariants && (
        <>
          <button
            onClick={() => onToggleVariants(product.id)}
            className="ml-14 mt-3 text-sm text-primary hover:text-primary/80 font-medium flex items-center gap-1 transition-colors"
          >
            {product.showVariants ? (
              <>
                <ChevronUp className="w-4 h-4" />
                Hide variants
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" />
                Show variants
              </>
            )}
          </button>
          
          {product.showVariants && (
            <div className="mt-3 space-y-2">
              <SortableContext
                items={product.variants.map((v) => `variant-${product.id}-${v.id}`)}
                strategy={verticalListSortingStrategy}
              >
                {product.variants.map((variant) => (
                  <VariantItem
                    key={variant.id}
                    variant={variant}
                    productId={product.id}
                    onDiscountChange={onDiscountChange}
                  />
                ))}
              </SortableContext>
            </div>
          )}
        </>
      )}
    </div>
  );
};
