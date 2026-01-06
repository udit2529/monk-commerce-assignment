import { useEffect, useRef, useState, useCallback } from 'react';
import { Search, X, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useProducts } from '@/hooks/useProducts';
import { ProductPickerItem } from './ProductPickerItem';
import { Product, ProductVariant, SelectedProduct, SelectedVariant } from '@/types/product';
import { useDebounce } from '@/hooks/useDebounce';

interface ProductPickerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (products: SelectedProduct[]) => void;
  editingProductId?: string;
}

export const ProductPicker = ({
  open,
  onClose,
  onSelect,
  editingProductId,
}: ProductPickerProps) => {
  const { products, loading, hasMore, search, loadMore, reset, fetchProducts } = useProducts();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProducts, setSelectedProducts] = useState<Map<number, Set<number>>>(new Map());
  const scrollRef = useRef<HTMLDivElement>(null);
  const debouncedSearch = useDebounce(searchQuery, 300);

  useEffect(() => {
    if (open) {
      fetchProducts('', 1, true);
    } else {
      reset();
      setSearchQuery('');
      setSelectedProducts(new Map());
    }
  }, [open, fetchProducts, reset]);

  useEffect(() => {
    search(debouncedSearch);
  }, [debouncedSearch, search]);

  const handleScroll = useCallback(() => {
    if (!scrollRef.current) return;
    
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    if (scrollHeight - scrollTop <= clientHeight + 100 && !loading && hasMore) {
      loadMore();
    }
  }, [loading, hasMore, loadMore]);

  const handleToggleProduct = (product: Product, selected: boolean) => {
    setSelectedProducts((prev) => {
      const newMap = new Map(prev);
      if (selected) {
        newMap.set(product.id, new Set(product.variants.map((v) => v.id)));
      } else {
        newMap.delete(product.id);
      }
      return newMap;
    });
  };

  const handleToggleVariant = (
    product: Product,
    variant: ProductVariant,
    selected: boolean
  ) => {
    setSelectedProducts((prev) => {
      const newMap = new Map(prev);
      const variantSet = newMap.get(product.id) || new Set();
      
      if (selected) {
        variantSet.add(variant.id);
        newMap.set(product.id, variantSet);
      } else {
        variantSet.delete(variant.id);
        if (variantSet.size === 0) {
          newMap.delete(product.id);
        } else {
          newMap.set(product.id, variantSet);
        }
      }
      
      return newMap;
    });
  };

  const handleConfirm = () => {
    const selected: SelectedProduct[] = [];
    
    selectedProducts.forEach((variantIds, productId) => {
      const product = products.find((p) => p.id === productId);
      if (!product) return;
      
      const variants: SelectedVariant[] = product.variants
        .filter((v) => variantIds.has(v.id))
        .map((v) => ({
          id: v.id,
          productId: product.id,
          title: v.title,
          price: v.price,
          discountType: 'percentage' as const,
        }));
      
      if (variants.length > 0) {
        selected.push({
          id: `${Date.now()}-${product.id}`,
          productId: product.id,
          title: product.title,
          image: product.image?.src || null,
          variants,
          showVariants: false,
          discountType: 'percentage',
        });
      }
    });
    
    onSelect(selected);
    onClose();
  };

  const totalSelected = Array.from(selectedProducts.values()).reduce(
    (acc, set) => acc + set.size,
    0
  );

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-lg p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 pb-0">
          <DialogTitle className="text-lg font-semibold">
            Select Products
          </DialogTitle>
        </DialogHeader>
        
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search product"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-9"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
        
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="max-h-[400px] overflow-y-auto border-t border-b border-border scrollbar-thin"
        >
          {products.length === 0 && !loading ? (
            <div className="p-8 text-center text-muted-foreground">
              No products found
            </div>
          ) : (
            products.map((product) => (
              <ProductPickerItem
                key={product.id}
                product={product}
                selectedVariants={Array.from(
                  selectedProducts.get(product.id) || []
                )}
                onToggleProduct={handleToggleProduct}
                onToggleVariant={handleToggleVariant}
              />
            ))
          )}
          
          {loading && (
            <div className="flex items-center justify-center p-4">
              <Loader2 className="w-5 h-5 animate-spin text-primary" />
            </div>
          )}
        </div>
        
        <div className="p-4 flex items-center justify-between border-t border-border bg-muted/30">
          <span className="text-sm text-muted-foreground">
            {totalSelected} product{totalSelected !== 1 ? 's' : ''} selected
          </span>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={totalSelected === 0}
            >
              Add
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
