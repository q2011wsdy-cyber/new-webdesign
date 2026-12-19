import './send-button.css';

export function SendButton({label,disabled}:{label:string;disabled:boolean}){
 return <button type="submit" className="ai-send-button" aria-label={label} disabled={disabled}>
  <img src="/assets/works/uvpinter/components/assets/lucide/arrow-up.svg" alt=""/>
 </button>
}
