export interface ZetcomConfig {
  host: string;
  username: string;
  password: string;
  application: string;
}

export interface ZetcomSearchResponse {
  success: boolean;
  data?: any;
  message?: string;
}

export interface ZetcomModuleDefinition {
  name: string;
  fields: string[];
}
