/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { getTranslation } from '../translations';
import { LanguageMode } from '../types';

interface BilingualTextProps {
  tKey: string;
  mode: LanguageMode;
  className?: string;
  subClassName?: string;
  inline?: boolean;
}

export default function BilingualText({
  tKey,
  mode,
  className = "",
  subClassName = "",
  inline = false
}: BilingualTextProps) {
  const { primary, sub } = getTranslation(tKey, mode);

  if (inline) {
    return (
      <span className={className}>
        {primary}
        {sub && (
          <span className={`text-[11px] opacity-80 font-normal ml-1.5 font-sans ${subClassName}`}>
            ({sub})
          </span>
        )}
      </span>
    );
  }

  return (
    <div className="flex flex-col text-left">
      <span className={className}>{primary}</span>
      {sub && (
        <span className={`text-[11px] opacity-75 font-normal tracking-wide leading-tight mt-0.5 font-sans ${subClassName}`}>
          {sub}
        </span>
      )}
    </div>
  );
}
