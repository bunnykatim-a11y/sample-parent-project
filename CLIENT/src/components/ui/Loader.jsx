
import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';

const Loader = ({ className }) => {
    return <Loader2 className={cn("animate-spin text-primary", className)} />;
};

export default Loader;
