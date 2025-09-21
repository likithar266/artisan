
'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { handleDeleteProduct } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { DeleteConfirmationDialog } from './delete-confirmation-dialog';

type DeleteProductButtonProps = {
  productId: string;
  productName: string;
};

export function DeleteProductButton({ productId, productName }: DeleteProductButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const onDelete = () => {
    startTransition(async () => {
      const result = await handleDeleteProduct({ productId });
      if (result.success) {
        toast({
          title: 'Product Deleted',
          description: `Product "${productName}" has been successfully deleted.`,
        });
        setIsDialogOpen(false);
        router.refresh();
      } else {
        toast({
          variant: 'destructive',
          title: 'Error Deleting Product',
          description: result.error,
        });
        setIsDialogOpen(false);
      }
    });
  };

  return (
    <>
      <Button
        variant="destructive"
        size="icon"
        className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsDialogOpen(true)
        }}
      >
        <Trash2 className="h-4 w-4" />
        <span className="sr-only">Delete Product</span>
      </Button>
       <DeleteConfirmationDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onConfirm={onDelete}
        isPending={isPending}
        itemName={productName}
        itemType="product"
      />
    </>
  );
}
