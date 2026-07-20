import * as React from 'react';
import * as Primitive from '@radix-ui/react-navigation-menu';
import { ChevronDown } from 'lucide-react';
import './navigation-menu.css';

export const NavigationMenu = React.forwardRef(({ className = '', children, ...props }, ref) => (
  <Primitive.Root ref={ref} className={`radix-navigation ${className}`} {...props}>
    <Primitive.List className="radix-navigation-list">{children}</Primitive.List>
    <div className="radix-navigation-viewport-wrap"><Primitive.Viewport className="radix-navigation-viewport" /></div>
  </Primitive.Root>
));
NavigationMenu.displayName = 'NavigationMenu';

export const NavigationMenuItem = Primitive.Item;

export const NavigationMenuTrigger = React.forwardRef(({ children, className = '', ...props }, ref) => (
  <Primitive.Trigger ref={ref} className={`radix-navigation-trigger ${className}`} {...props}>
    {children}<ChevronDown aria-hidden="true" />
  </Primitive.Trigger>
));
NavigationMenuTrigger.displayName = 'NavigationMenuTrigger';

export const NavigationMenuContent = React.forwardRef(({ className = '', ...props }, ref) => (
  <Primitive.Content ref={ref} className={`radix-navigation-content ${className}`} {...props} />
));
NavigationMenuContent.displayName = 'NavigationMenuContent';

export const NavigationMenuLink = Primitive.Link;
