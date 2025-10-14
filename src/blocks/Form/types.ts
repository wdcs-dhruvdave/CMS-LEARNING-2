export interface FileUploadField {
  blockName?: string;
  blockType: 'fileUpload';
  name: string;
  label?: string;
  width?: number;
  required?: boolean;
  allowMultiple?: boolean;
  placeholder?: string;
}
