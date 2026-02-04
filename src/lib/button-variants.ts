import { cva } from "class-variance-authority";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary/85 backdrop-blur-md border border-white/10 text-primary-foreground shadow-lg hover:bg-primary/95 hover:shadow-xl hover:scale-[1.02] transition-all duration-300",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-lg",
        outline: "border border-white/10 bg-background/20 backdrop-blur-md hover:bg-accent/20 hover:text-accent-foreground shadow-sm hover:shadow-md transition-all duration-300",
        secondary: "bg-secondary/60 backdrop-blur-md border border-white/10 text-secondary-foreground shadow-md hover:bg-secondary/80 hover:shadow-lg transition-all duration-300",
        ghost: "hover:bg-accent/20 hover:backdrop-blur-sm transition-all duration-300",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);
