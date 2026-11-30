interface NeurolinkLogoProps {
  className?: string;
  size?: number;
}

/**
 * Free-standing custom Neurolink Logo (no bounding box/container)
 * High-definition vector mark combining neural nodes, synapse lines, and the iconic N.
 */
export function NeurolinkLogo({ className = 'w-7 h-7', size = 28 }: NeurolinkLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Neurolink Logo"
    >
      {/* Dynamic Synaptic Interconnection Lines */}
      <line
        x1="7"
        y1="29"
        x2="18"
        y2="18"
        stroke="var(--biro)"
        strokeWidth="1.5"
        strokeDasharray="2 2"
        strokeOpacity="0.75"
      />
      <line
        x1="18"
        y1="18"
        x2="29"
        y2="7"
        stroke="var(--biro)"
        strokeWidth="1.5"
        strokeDasharray="2 2"
        strokeOpacity="0.75"
      />
      <line
        x1="18"
        y1="18"
        x2="7"
        y2="7"
        stroke="var(--biro)"
        strokeWidth="1.5"
        strokeDasharray="2 2"
        strokeOpacity="0.75"
      />
      <line
        x1="18"
        y1="18"
        x2="29"
        y2="29"
        stroke="var(--biro)"
        strokeWidth="1.5"
        strokeDasharray="2 2"
        strokeOpacity="0.75"
      />

      {/* Bold Free-Standing 'N' Trunk */}
      <path
        d="M7 29V7L29 29V7"
        stroke="currentColor"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Interconnected Neural Synapse Nodes */}
      <circle cx="7" cy="7" r="3.2" fill="var(--biro)" />
      <circle cx="7" cy="29" r="3.2" fill="var(--biro)" />
      <circle cx="29" cy="7" r="3.2" fill="var(--biro)" />
      <circle cx="29" cy="29" r="3.2" fill="var(--biro)" />
      <circle cx="18" cy="18" r="2.2" fill="currentColor" />
    </svg>
  );
}
