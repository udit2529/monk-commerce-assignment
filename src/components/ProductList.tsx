import { useState, useCallback } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { ProductItem } from './ProductItem';
import { ProductPicker } from './ProductPicker';
import { SelectedProduct } from '@/types/product';
import { Button } from '@/components/ui/button';

const createEmptyProduct = (): SelectedProduct => ({
  id: `empty-${Date.now()}`,
  productId: 0,
  title: 'Select Product',
  image: null,
  variants: [],
  showVariants: false,
  discountType: 'percentage',
});

export const ProductList = () => {
  const [products, setProducts] = useState<SelectedProduct[]>([
    createEmptyProduct(),
  ]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over || active.id === over.id) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    // Check if we're dragging variants
    if (activeId.startsWith('variant-') && overId.startsWith('variant-')) {
      const [, activeProductId, activeVariantId] = activeId.split('-');
      const [, overProductId, overVariantId] = overId.split('-');
      
      if (activeProductId === overProductId) {
        setProducts((items) =>
          items.map((product) => {
            if (product.id !== activeProductId) return product;
            
            const oldIndex = product.variants.findIndex(
              (v) => v.id === Number(activeVariantId)
            );
            const newIndex = product.variants.findIndex(
              (v) => v.id === Number(overVariantId)
            );
            
            return {
              ...product,
              variants: arrayMove(product.variants, oldIndex, newIndex),
            };
          })
        );
      }
      return;
    }

    // Dragging products
    setProducts((items) => {
      const oldIndex = items.findIndex((item) => item.id === activeId);
      const newIndex = items.findIndex((item) => item.id === overId);
      return arrayMove(items, oldIndex, newIndex);
    });
  };

  const handleToggleVariants = useCallback((id: string) => {
    setProducts((items) =>
      items.map((item) =>
        item.id === id ? { ...item, showVariants: !item.showVariants } : item
      )
    );
  }, []);

  const handleRemove = useCallback((id: string) => {
    setProducts((items) => items.filter((item) => item.id !== id));
  }, []);

  const handleEdit = useCallback((id: string) => {
    setEditingProductId(id);
    setPickerOpen(true);
  }, []);

  const handleAddProduct = useCallback(() => {
    setProducts((items) => [...items, createEmptyProduct()]);
  }, []);

  const handleSelectProducts = useCallback(
    (selected: SelectedProduct[]) => {
      if (!editingProductId) return;
      
      setProducts((items) => {
        const index = items.findIndex((item) => item.id === editingProductId);
        if (index === -1) return items;
        
        const newItems = [...items];
        newItems.splice(index, 1, ...selected);
        return newItems;
      });
      
      setEditingProductId(null);
    },
    [editingProductId]
  );

  const handleDiscountChange = useCallback(
    (
      productId: string,
      variantId: number | null,
      discount: number | undefined,
      type: 'flat' | 'percentage'
    ) => {
      setProducts((items) =>
        items.map((item) => {
          if (item.id !== productId) return item;
          
          if (variantId === null) {
            return { ...item, discount, discountType: type };
          }
          
          return {
            ...item,
            variants: item.variants.map((v) =>
              v.id === variantId ? { ...v, discount, discountType: type } : v
            ),
          };
        })
      );
    },
    []
  );

  const canRemove = products.length > 1;

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Add Products</h1>
        <p className="text-muted-foreground mt-1">
          Select products and configure discounts
        </p>
      </div>

      <div className="mb-4">
        <div className="grid grid-cols-[1fr,auto,auto] gap-4 px-4 py-2 text-sm font-medium text-muted-foreground">
          <span>Product</span>
          <span>Discount</span>
          <span className="w-7"></span>
        </div>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={products.map((p) => p.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-3">
            {products.map((product, index) => (
              <ProductItem
                key={product.id}
                product={product}
                index={index}
                canRemove={canRemove}
                onToggleVariants={handleToggleVariants}
                onRemove={handleRemove}
                onEdit={handleEdit}
                onDiscountChange={handleDiscountChange}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <Button
        variant="outline"
        onClick={handleAddProduct}
        className="mt-4 w-full border-dashed border-2 text-muted-foreground hover:text-foreground hover:border-solid"
      >
        <Plus className="w-4 h-4 mr-2" />
        Add Product
      </Button>

      <ProductPicker
        open={pickerOpen}
        onClose={() => {
          setPickerOpen(false);
          setEditingProductId(null);
        }}
        onSelect={handleSelectProducts}
        editingProductId={editingProductId || undefined}
      />
    </div>
  );
};
