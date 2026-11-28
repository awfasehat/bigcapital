import { ReactNode } from 'react';
import { BerkaosLogo } from '@/components/Icons/BerkaosLogo';
import styled from 'styled-components';

interface AuthContainerProps {
  children: ReactNode;
}

export function AuthContainer({ children }: AuthContainerProps) {
  return (
    <AuthPage>
      <AuthInsider>
        <AuthLogo>
          <BerkaosLogo height={37} />
        </AuthLogo>

        {children}
      </AuthInsider>
    </AuthPage>
  );
}

const AuthPage = styled.div``;
const AuthInsider = styled.div`
  width: 384px;
  margin: 0 auto;
  margin-bottom: 40px;
  padding-top: 80px;
`;

// Berkaos: the logo <img> is display:block, so center it with flex.
const AuthLogo = styled.div`
  display: flex;
  justify-content: center;
  margin-bottom: 40px;
`;
