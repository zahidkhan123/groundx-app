import React, { createContext, useContext, useState } from 'react';

const TabBarVisibilityContext = createContext({
  isVisible: true,
  setIsVisible: () => {},
});

export const TabBarVisibilityProvider = ({ children }) => {
  const [isVisible, setIsVisible] = useState(true);

  return (
    <TabBarVisibilityContext.Provider value={{ isVisible, setIsVisible }}>
      {children}
    </TabBarVisibilityContext.Provider>
  );
};

export const useTabBarVisibility = () => useContext(TabBarVisibilityContext);
