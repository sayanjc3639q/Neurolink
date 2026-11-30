interface NeurolinkLogoProps {
  className?: string;
  size?: number;
}

/**
 * Custom Neurolink SVG Logo:
 * Represents interconnected neural synopsis nodes inside an iconic knowledge puzzle lettermark 'N'
 */
export function NeurolinkLogo({ className = 'w-7 h-7', size = 28 }: NeurolinkLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Neurolink Logo"
    >
      {/* Background container with rounded edges */}
      <rect width="40" height="40" rx="8" fill="currentColor" fillOpacity="0.1" />
      <rect
        x="0.5"
        y="0.5"
        width="39"
        height="39"
        rx="7.5"
        stroke="currentColor"
        strokeOpacity="0.2"
      />

      {/* Neural Synapse Interconnection Lines */}
      <path
        d="M12 28L20 20M20 20L28 12M20 20L12 12M20 20L28 28"
        stroke="var(--biro)"
        strokeWidth="1.5"
        strokeDasharray="2 2"
        strokeOpacity="0.6"
      />

      {/* Stylized 'N' Main Trunk */}
      <path
        d="M12 30V10L28 30V10"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Neural Network Nodes */}
      <circle cx="12" cy="10" r="2.75" fill="var(--biro)" />
      <circle cx="12" cy="30" r="2.75" fill="var(--biro)" />
      <circle cx="28" cy="10" r="2.75" fill="var(--biro)" />
      <circle cx="28" cy="30" r="2.75" fill="var(--biro)" />
      <circle cx="20" cy="20" r="2" fill="currentColor" />
    </svg>
  );
}
