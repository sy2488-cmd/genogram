// Gender types
export type Gender = 'male' | 'female' | 'non-binary' | 'unknown';

// Role types
export type PersonRole = 
  | 'self' 
  | 'sibling' 
  | 'parent' 
  | 'grandparent' 
  | 'child' 
  | 'partner' 
  | 'ex-partner' 
  | 'step-parent' 
  | 'guardian' 
  | 'other';

// Relationship types for couples
export type CoupleRelationshipType = 
  | 'married' 
  | 'divorced' 
  | 'separated' 
  | 'cohabiting' 
  | 'dating' 
  | 'widowed';

// Parent-child relationship types
export type ParentChildRelationshipType = 
  | 'biological-parent' 
  | 'adoptive-parent' 
  | 'foster-parent' 
  | 'step-parent'
  | 'biological-child'
  | 'adoptive-child'
  | 'foster-child'
  | 'step-child';

// Sibling relationship types
export type SiblingRelationshipType = 
  | 'full-sibling' 
  | 'half-sibling' 
  | 'step-sibling';

// All relationship types combined
export type RelationshipType = 
  | CoupleRelationshipType 
  | ParentChildRelationshipType 
  | SiblingRelationshipType;

// Emotional quality
export type EmotionalQuality = 
  | 'very-close' 
  | 'close' 
  | 'neutral' 
  | 'strained' 
  | 'cut-off';

// Person in genogram
export interface Person {
  id: string;
  genogramId: string;
  fullName?: string;
  nickname?: string;
  gender: Gender;
  role: PersonRole;
  isAlive: boolean;
  birthYear?: number;
  deathYear?: number;
  generationLevel: number;
  isCoreFamily: boolean;
}

// Relationship between two people
export interface Relationship {
  id: string;
  genogramId: string;
  person1Id: string;
  person2Id: string;
  relationshipType: RelationshipType;
  emotionalQuality?: EmotionalQuality;
  startYear?: number;
  endYear?: number;
  notes?: string;
}

// Questionnaire data structure
export interface QuestionnaireData {
  // Basic setup
  generations: 3 | 4;
  includeChildren: boolean;
  includePartners: boolean;
  
  // Self information
  self: PersonData;
  
  // Siblings
  siblings: SiblingData[];
  
  // Parents
  mother?: ParentData;
  father?: ParentData;
  parentsRelationship?: CoupleRelationshipData;
  
  // Grandparents (if 4 generations)
  maternalGrandmother?: PersonData;
  maternalGrandfather?: PersonData;
  paternalGrandmother?: PersonData;
  paternalGrandfather?: PersonData;
  maternalGrandparentsRelationship?: CoupleRelationshipData;
  paternalGrandparentsRelationship?: CoupleRelationshipData;
  
  // Partners and children
  partners: PartnerData[];
  
  // Other key people
  otherPeople: OtherPersonData[];
  
  // Relationship qualities (optional)
  relationshipQualities?: RelationshipQualityData[];
}

// Health history types
export interface HealthHistory {
  mentalHealth?: string[]; // e.g., ['depression', 'anxiety', 'bipolar', 'schizophrenia', 'ptsd', 'other']
  physicalHealth?: string[]; // e.g., ['diabetes', 'heart-disease', 'cancer', 'hypertension', 'other']
  substanceUse?: {
    alcohol?: 'none' | 'social' | 'heavy' | 'recovering' | 'active-abuse';
    drugs?: 'none' | 'past' | 'recovering' | 'active-abuse';
    tobacco?: 'none' | 'past' | 'current';
    details?: string;
  };
  medications?: string;
  notes?: string;
}

// Basic person data from questionnaire
export interface PersonData {
  fullName?: string;
  nickname?: string;
  gender: Gender;
  isAlive: boolean;
  birthYear?: number;
  deathYear?: number;
  age?: number; // Current age or age at death
  healthHistory?: HealthHistory;
}

// Sibling specific data
export interface SiblingData extends PersonData {
  siblingType: 'full' | 'half' | 'step';
  sharedParent?: 'mother' | 'father' | 'both';
  isOlder: boolean;
}

// Parent specific data
export interface ParentData extends PersonData {
  relationshipToSelf: 'biological' | 'adoptive' | 'foster' | 'step';
  newPartner?: PersonData;
  newPartnerRelationship?: CoupleRelationshipType;
}

// Couple relationship data
export interface CoupleRelationshipData {
  type: CoupleRelationshipType;
  startYear?: number;
  endYear?: number;
}

// Partner (self's partner) data
export interface PartnerData extends PersonData {
  relationshipType: CoupleRelationshipType;
  relationshipStartYear?: number;
  relationshipEndYear?: number;
  children: ChildData[];
}

// Child data
export interface ChildData extends PersonData {
  birthOrder: number;
  relationshipToSelf: 'biological' | 'adoptive' | 'foster' | 'step';
}

// Other person (step-parent, guardian, etc.)
export interface OtherPersonData extends PersonData {
  role: PersonRole;
  relationshipPath: string; // e.g., "mother's partner", "father's new spouse"
  relatedPersonId?: string;
  broughtChildren?: PersonData[];
}

// Relationship quality tracking
export interface RelationshipQualityData {
  person1Description: string; // e.g., "self", "mother", etc.
  person2Description: string;
  quality: EmotionalQuality;
}

// Complete genogram with all data
export interface Genogram {
  id: string;
  userId: string;
  folderId?: string;
  title: string;
  description?: string;
  generations: 3 | 4;
  questionnaireData: QuestionnaireData;
  createdAt: Date;
  updatedAt: Date;
}

// Folder for organizing genograms
export interface Folder {
  id: string;
  userId: string;
  name: string;
  description?: string;
  genogramCount?: number;
  createdAt: Date;
  updatedAt: Date;
}

// User
export interface User {
  id: string;
  email: string;
  name?: string;
  profession?: string;
  timezone?: string;
  defaultGenerations: 3 | 4;
  defaultExportFormat: 'png' | 'pdf' | 'svg';
  createdAt: Date;
  updatedAt: Date;
}

// Feedback
export interface Feedback {
  id: string;
  userId?: string;
  genogramId?: string;
  feedbackType: 'bug' | 'feature' | 'general';
  message: string;
  pageUrl?: string;
  userAgent?: string;
  status: 'new' | 'in-review' | 'resolved' | 'dismissed';
  adminNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Export options
export interface ExportOptions {
  format: 'png' | 'pdf' | 'svg';
  includeLegend: boolean;
  includeMetadata: boolean;
  userName?: string;
  generationDate?: Date;
}
