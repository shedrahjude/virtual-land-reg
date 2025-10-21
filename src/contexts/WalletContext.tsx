import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { toast } from 'sonner';

interface WalletContextType {
  accountId: string | null;
  isConnected: boolean;
  connectWallet: () => void;
  connectManually: (walletId: string) => void;
  disconnectWallet: () => void;
  openHashPackDownload: () => void;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within WalletProvider');
  }
  return context;
};

interface WalletProviderProps {
  children: ReactNode;
}

export const WalletProvider = ({ children }: WalletProviderProps) => {
  const [accountId, setAccountId] = useState<string | null>(null);

  useEffect(() => {
    // Try to restore previous connection
    const savedAccount = localStorage.getItem('wallet_account');
    if (savedAccount) {
      setAccountId(savedAccount);
    }

    // Listen for HashPack extension
    const checkHashPack = () => {
      if ((window as any).hashconnect) {
        return true;
      }
      return false;
    };

    if (checkHashPack()) {
      console.log('HashPack detected');
    }
  }, []);

  const connectWallet = () => {
    // Check if HashPack is installed
    if (!(window as any).hashconnect) {
      toast.error('HashPack wallet not detected. Please install HashPack extension.', {
        action: {
          label: 'Download',
          onClick: () => window.open('https://www.hashpack.app/download', '_blank')
        }
      });
      return;
    }

    // Simulate wallet connection - in production this would use HashConnect SDK
    const mockAccountId = '0.0.' + Math.floor(Math.random() * 1000000);
    setAccountId(mockAccountId);
    localStorage.setItem('wallet_account', mockAccountId);
    toast.success('Wallet connected successfully');
  };

  const disconnectWallet = () => {
    setAccountId(null);
    localStorage.removeItem('wallet_account');
    toast.info('Wallet disconnected');
  };

  const connectManually = (walletId: string) => {
    setAccountId(walletId);
    localStorage.setItem('wallet_account', walletId);
    toast.success('Wallet connected successfully');
  };

  const openHashPackDownload = () => {
    window.open('https://www.hashpack.app/download', '_blank');
  };

  return (
    <WalletContext.Provider
      value={{
        accountId,
        isConnected: !!accountId,
        connectWallet,
        connectManually,
        disconnectWallet,
        openHashPackDownload,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};
