import { HTMLAttributes } from 'react';

export type Paths = {
  home?: string;
  history?: string;
  chat?: string;
  profile?: string;
  search?: string;
};

export type RequiredPaths = Required<Paths>;

export type NavbarProps = HTMLAttributes<HTMLElement> & {
  numberOfMessages?: number;
  paths?: Paths;
  temporaryIsAdmin?: boolean;
};
