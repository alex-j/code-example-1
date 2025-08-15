import { User } from 'src/users/user.entity';

export type JwtPayload = {
  id: number;
};

export type UserForResponse = Pick<User, 'firstName' | 'lastName' | 'email'>;

export type TokensForReponse = {
  access: {
    token: string;
    ttl: string;
  };
  refresh: {
    token: string;
    ttl: string;
  };
};

export type UserAndTokensForResponse = {
  tokens: TokensForReponse;
  user: UserForResponse;
};
