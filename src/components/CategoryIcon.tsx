import React from 'react';
import {
  Briefcase,
  Code2,
  Compass,
  Film,
  GraduationCap,
  Image,
  Layers,
  PenLine,
} from 'lucide-react';

interface CategoryIconProps {
  name: string;
  className?: string;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({ name, className = 'w-4 h-4' }) => {
  switch (name) {
    case 'PenLine':
      return <PenLine className={className} aria-hidden="true" />;
    case 'Image':
      return <Image className={className} aria-hidden="true" />;
    case 'Film':
      return <Film className={className} aria-hidden="true" />;
    case 'Code2':
      return <Code2 className={className} aria-hidden="true" />;
    case 'Layers':
      return <Layers className={className} aria-hidden="true" />;
    case 'GraduationCap':
      return <GraduationCap className={className} aria-hidden="true" />;
    case 'Briefcase':
      return <Briefcase className={className} aria-hidden="true" />;
    case 'Compass':
      return <Compass className={className} aria-hidden="true" />;
    default:
      return <Layers className={className} aria-hidden="true" />;
  }
};
