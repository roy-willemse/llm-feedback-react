// Document interface
export interface Document {
  id: string;
  name: string;
  isSelected: boolean;
}

// Document state interface
export interface DocumentState {
  documents: Document[];
  loading: boolean;
  hasFetchedDocuments: boolean;
}
