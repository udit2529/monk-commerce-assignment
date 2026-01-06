import { Product, ProductVariant } from '@/types/product';
import { Checkbox } from '@/components/ui/checkbox';
import { ChevronRight, ChevronDown } from 'lucide-react';
import { useState } from 'react';

interface ProductPickerItemProps {
  product: Product;
  selectedVariants: number[];
  onToggleProduct: (product: Product, selected: boolean) => void;
  onToggleVariant: (product: Product, variant: ProductVariant, selected: boolean) => void;
}

export const ProductPickerItem = ({
  product,
  selectedVariants,
  onToggleProduct,
  onToggleVariant,
}: ProductPickerItemProps) => {
  const [expanded, setExpanded] = useState(false);
  
  const allVariantsSelected = product.variants.every((v) =>
    selectedVariants.includes(v.id)
  );
  const someVariantsSelected = product.variants.some((v) =>
    selectedVariants.includes(v.id)
  );
  
  const hasMultipleVariants = product.variants.length > 1;

  return (
    <div className="border-b border-border last:border-b-0">
      <div className="flex items-center gap-3 p-3 hover:bg-muted/50 transition-colors">
        <Checkbox
          checked={allVariantsSelected}
          onCheckedChange={(checked) => onToggleProduct(product, !!checked)}
          className="data-[state=indeterminate]:bg-primary"
          {...(someVariantsSelected && !allVariantsSelected
            ? { 'data-state': 'indeterminate' }
            : {})}
        />
        
        {product.image && (
          <img
            src={product.image.src}
            alt={product.title}
            className="w-9 h-9 rounded object-cover border border-border"
          />
        )}
        
        <span className="flex-1 text-sm font-medium text-foreground">
          {product.title}
        </span>
        
        {hasMultipleVariants && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-1 hover:bg-muted rounded transition-colors"
          >
            {expanded ? (
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            ) : (
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            )}
          </button>
        )}
      </div>
      
      {hasMultipleVariants && expanded && (
        <div className="pl-12 pb-2">
          {product.variants.map((variant) => (
            <div
              key={variant.id}
              className="flex items-center gap-3 p-2 hover:bg-muted/30 rounded transition-colors"
            >
              <Checkbox
                checked={selectedVariants.includes(variant.id)}
                onCheckedChange={(checked) =>
                  onToggleVariant(product, variant, !!checked)
                }
              />
              <span className="flex-1 text-sm text-foreground">
                {variant.title}
              </span>
              <span className="text-sm text-muted-foreground">
                ${variant.price}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
