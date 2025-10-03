import React, { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { AlertTriangle, Trash2, X, Loader2 } from "lucide-react";

const DeleteEnquiryDialog = ({
  isOpen,
  onClose,
  onConfirm,
  enquiryNo,
  relatedCount = 1,
  isLoading = false,
}) => {
  const [deletionType, setDeletionType] = useState('single');

  const handleConfirm = async () => {
    await onConfirm(deletionType);
  };

  const handleClose = () => {
    setDeletionType('single'); // Reset to default
    onClose();
  };

  const getConfirmButtonText = () => {
    if (isLoading) {
      return 'Deleting...';
    }
    return deletionType === 'bulk' ? 'Delete All Related' : 'Delete Enquiry';
  };

  const getWarningMessage = () => {
    return deletionType === 'bulk' 
      ? 'This action cannot be undone. All related enquiries will be permanently deleted.'
      : 'This action cannot be undone. The enquiry will be permanently deleted.';
  };

  const getWarningMessageJSX = () => {
    if (deletionType === 'bulk') {
      return (
        <>
          This action cannot be undone. <span className="font-bold">All related enquiries will be permanently deleted.</span>
        </>
      );
    } else {
      return (
        <>
          This action cannot be undone. <span className="font-bold">The enquiry will be permanently deleted.</span>
        </>
      );
    }
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={handleClose}>
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10">
                <AlertTriangle className="h-5 w-5 text-destructive" />
              </div>
              <AlertDialogTitle className="text-lg font-semibold text-foreground">
                Delete Enquiry
              </AlertDialogTitle>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="h-8 w-8 p-0 hover:bg-muted"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          
          <AlertDialogDescription className="text-sm text-muted-foreground">
            Choose what you want to delete
          </AlertDialogDescription>

          <RadioGroup
            value={deletionType}
            onValueChange={setDeletionType}
            className="space-y-3"
          >
            <div className="flex items-start space-x-3 p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors">
              <RadioGroupItem 
                value="single" 
                id="single" 
                className="mt-1"
              />
              <div className="flex-1 space-y-1">
                <Label 
                  htmlFor="single" 
                  className="flex items-center gap-3 text-sm font-medium cursor-pointer text-foreground"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100">
                    <Trash2 className="h-4 w-4 text-blue-600" />
                  </div>
                  Delete Single Enquiry
                </Label>
                <p className="text-xs text-muted-foreground ml-11">
                  Delete only {enquiryNo}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors">
              <RadioGroupItem 
                value="bulk" 
                id="bulk" 
                className="mt-1"
              />
              <div className="flex-1 space-y-1">
                <Label 
                  htmlFor="bulk" 
                  className="flex items-center gap-3 text-sm font-medium cursor-pointer text-foreground"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100">
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </div>
                  Delete All Related Enquiries
                </Label>
                <p className="text-xs text-muted-foreground ml-11">
                  Delete all {relatedCount} enquiries related to {enquiryNo}
                </p>
              </div>
            </div>
          </RadioGroup>

          <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
            <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-red-800 font-medium">
              {getWarningMessageJSX()}
            </p>
          </div>
        </AlertDialogHeader>
        
        <AlertDialogFooter className="gap-2">
          <AlertDialogCancel asChild>
            <Button variant="outline" disabled={isLoading}>
              Cancel
            </Button>
          </AlertDialogCancel>
          <Button
            variant="destructive"
            onClick={handleConfirm}
            disabled={isLoading}
            className="gap-2 bg-destructive hover:bg-destructive/90 text-destructive-foreground"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
            {getConfirmButtonText()}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteEnquiryDialog;
