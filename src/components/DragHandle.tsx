import { GripVertical } from 'lucide-react';
import { forwardRef } from 'react';

interface DragHandleProps {
  listeners?: any;
  attributes?: any;
}

export const DragHandle = forwardRef<HTMLButtonElement, DragHandleProps>(
  ({ listeners, attributes }, ref) => {
    return (
      <button
        ref={ref}
        className="drag-handle p-1 rounded hover:bg-muted transition-colors"
        {...listeners}
        {...attributes}
      >
        <GripVertical className="w-5 h-5" />
      </button>
    );
  }
);

DragHandle.displayName = 'DragHandle';
