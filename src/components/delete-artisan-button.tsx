
'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { handleDeleteArtisan } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { DeleteConfirmationDialog } from './delete-confirmation-dialog';

type DeleteArtisanButtonProps = {
  artisanId: string;
  artisanName: string;
};

export function DeleteArtisanButton({ artisanId, artisanName }: DeleteArtisanButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const onDelete = () => {
    startTransition(async () => {
      const result = await handleDeleteArtisan({ artisanId });
      if (result.success) {
        toast({
          title: 'Artisan Deleted',
          description: `Artisan "${artisanName}" has been successfully deleted.`,
        });
        setIsDialogOpen(false);
        router.refresh();
      } else {
        toast({
          variant: 'destructive',
          title: 'Error Deleting Artisan',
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
        <span className="sr-only">Delete Artisan</span>
      </Button>
      <DeleteConfirmationDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onConfirm={onDelete}
        isPending={isPending}
        itemName={artisanName}
        itemType="artisan"
      />
    </>
  );
}
