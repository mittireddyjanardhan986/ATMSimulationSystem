import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function fileRequiredValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    const allowedTypes = ["image/jpeg", "image/png", "application/pdf"];
    if (value === null || value === undefined || value === '') {
      return { 'requiredFile': true };
    }
    
    if (value instanceof File) {
      const fileType = value.type;
      
      if (!allowedTypes.includes(fileType)) {
        return { 
          'invalidFileType': true,
          'requiredTypes': allowedTypes
        };
      }
    } 
    
    return null;
  };
}