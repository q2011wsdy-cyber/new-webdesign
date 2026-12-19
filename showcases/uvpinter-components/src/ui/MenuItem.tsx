import {forwardRef,type ButtonHTMLAttributes} from 'react';
import './menu-item.css';
export const MenuItem=forwardRef<HTMLButtonElement,ButtonHTMLAttributes<HTMLButtonElement>>(function MenuItem({className='',...props},ref){return <button type="button" {...props} ref={ref} className={'ui-menu-item '+className}/>});
