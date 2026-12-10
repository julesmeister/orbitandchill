/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import { getArcanaInfo } from '../../utils/arcanaInfo';
import { getMatrixInterpretation } from '../../utils/matrixInterpretations';
import { getElementLabel } from '../../utils/matrixElementDefinitions';
import { MatrixCalculation } from '../../utils/matrixCalculations';

interface MatrixInterpretationPanelProps {
  selectedPosition: string;
  matrixData: MatrixCalculation;
  hoveredPosition?: any; // Add this to access the hovered position data
}

const MatrixInterpretationPanel: React.FC<MatrixInterpretationPanelProps> = ({
  selectedPosition,
  matrixData,
  hoveredPosition
}) => {
  // Helper function to map position IDs to Matrix aspect types
  const getPositionAspectType = (positionId: string): 'incomeStreams' | 'moneyBlocks' | 'workLifeBalance' | 'ingredientsForLove' | 'pastLifeIncome' | 'sexuality' | 'powerOfAncestors' | 'momsTalents' | 'dadsTalents' | 'comfortZone' | 'pastLifeMoneyMindset' | 'selfExpression' | 'inspiration' | 'higherSelf' | 'heartsWishes' | 'dadsKarma' | 'momsKarma' | 'presentLifeTask' | 'pastLifeMistakes' | 'futureChildren' | 'asAParent' | 'destiny' | 'biggestObstacle' | 'reputation' | null => {
    const aspectMap: Record<string, 'incomeStreams' | 'moneyBlocks' | 'workLifeBalance' | 'ingredientsForLove' | 'pastLifeIncome' | 'sexuality' | 'powerOfAncestors' | 'momsTalents' | 'dadsTalents' | 'comfortZone' | 'pastLifeMoneyMindset' | 'selfExpression' | 'inspiration' | 'higherSelf' | 'heartsWishes' | 'dadsKarma' | 'momsKarma' | 'presentLifeTask' | 'pastLifeMistakes' | 'futureChildren' | 'asAParent' | 'destiny' | 'biggestObstacle' | 'reputation'> = {
      // INCOME & MONEY RELATED POSITIONS
      'K': 'incomeStreams',        // Income Streams (original mapping)
      'C': 'moneyBlocks',          // Money Block - financial obstacles and patterns
      'Q': 'pastLifeMoneyMindset', // Past Life Money Mindset - more specific interpretation
      'N': 'pastLifeIncome',       // Past Life Income (original mapping)

      // INDIVIDUAL LIFE PURPOSE POSITIONS
      'L': 'workLifeBalance',      // Work Life Balance (original mapping)
      'R': 'presentLifeTask',      // Present Life Task - specific interpretation
      'D': 'biggestObstacle',      // Biggest Obstacle in Life - specific interpretation  
      'A': 'reputation',           // Reputation - specific interpretation
      'E': 'comfortZone',          // Comfort Zone - specific interpretation
      'P': 'higherSelf',           // Higher Self - specific interpretation
      'T': 'selfExpression',       // Self Expression - specific interpretation
      'O': 'asAParent',            // As a Parent - specific interpretation

      // LOVE & RELATIONSHIPS POSITIONS
      'M': 'ingredientsForLove',   // Ingredients for Love (original mapping) 
      'B': 'inspiration',          // Inspiration - specific interpretation
      'FUTURE_CHILDREN': 'futureChildren', // Future Children - specific interpretation
      'TALENT': 'heartsWishes',    // Heart's Desire/Wishes - specific interpretation

      // SEXUALITY & INTIMATE ENERGY
      'V': 'sexuality',            // Sexuality (original mapping)
      'S': 'sexuality',            // Relationship sexuality and passion
      'U': 'sexuality',            // Intimate connection and sexual expression
      'W': 'sexuality',            // Physical attraction and magnetism
      'X': 'sexuality',            // Sexual healing and transformation

      // ANCESTRAL & FAMILY LINEAGE
      'POWER_OF_ANCESTORS': 'powerOfAncestors', // Power of Ancestors (original mapping)
      'J': 'pastLifeMistakes',     // Past Life Mistakes - specific interpretation

      // DAD'S TALENTS - PATERNAL LINEAGE GIFTS
      'F': 'dadsTalents',          // Dad's Talents - paternal lineage
      'F1': 'dadsTalents',         // Dad's Talents (outer)
      'F2': 'dadsTalents',         // Dad's Talents (inner)

      // MOM'S TALENTS - MATERNAL LINEAGE GIFTS  
      'G': 'momsTalents',          // Mom's Talents - maternal lineage
      'G1': 'momsTalents',         // Mom's Talents (outer)
      'G2': 'momsTalents',         // Mom's Talents (inner)

      // DAD'S KARMA - PATERNAL PATTERNS
      'H': 'dadsKarma',            // Dad's Karma - specific interpretation
      'H1': 'dadsKarma',           // Dad's Karma (outer)
      'H2': 'dadsKarma',           // Dad's Karma (inner)
      
      // MOM'S KARMA - MATERNAL PATTERNS
      'I': 'momsKarma',            // Mom's Karma - specific interpretation
      'I1': 'momsKarma',           // Mom's Karma (outer)
      'I2': 'momsKarma',           // Mom's Karma (inner)

      // HEART & SPIRITUAL PURPOSE
      'HEART_WISHES': 'heartsWishes', // Heart/Wishes - specific interpretation

      // AGE DESTINY POSITIONS - All age dots use destiny interpretations
      // These will be dynamically matched by any position starting with 'AGE_'
    };

    // Handle age destiny positions (AGE_*)
    if (positionId.startsWith('AGE_')) {
      return 'destiny';
    }

    return aspectMap[positionId] || null;
  };

  // Get the arcana number for this position
  let arcanaNumber: number | null = null;

  // Handle age destiny positions first
  if (selectedPosition.startsWith('AGE_') && hoveredPosition?.number) {
    arcanaNumber = hoveredPosition.number;
  } else if (matrixData.positions && selectedPosition in matrixData.positions) {
    arcanaNumber = matrixData.positions[selectedPosition as keyof typeof matrixData.positions];
  } else if (matrixData.centers && selectedPosition in matrixData.centers) {
    arcanaNumber = matrixData.centers[selectedPosition as keyof typeof matrixData.centers];
  } else if (matrixData.innerElements) {
    // Map inner element keys to their properties
    const innerElementMap: Record<string, keyof typeof matrixData.innerElements> = {
      'POWER_OF_ANCESTORS': 'heart',
      'TALENT': 'talent',
      'FUTURE_CHILDREN': 'guard',
      'HEART_WISHES': 'earthPurpose'
    };

    const innerElementKey = innerElementMap[selectedPosition];
    if (innerElementKey && matrixData.innerElements[innerElementKey]) {
      arcanaNumber = matrixData.innerElements[innerElementKey];
    }
  }

  if (!arcanaNumber) return null;

  const arcana = getArcanaInfo(arcanaNumber);
  const positionName = selectedPosition.startsWith('AGE_') && hoveredPosition?.label 
    ? hoveredPosition.label 
    : getElementLabel(selectedPosition); // Use the same function as tooltips
  const aspectType = getPositionAspectType(selectedPosition);
  const matrixInterpretation = aspectType ? getMatrixInterpretation(aspectType, arcanaNumber) : null;

  return (
    <div className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default">
      <div className="flex items-center gap-4 border-b border-separator-border bg-background-secondary-default p-4 sm:p-6">
        <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-accent-100 text-title-2-semibold text-accent-700">
          {arcanaNumber}
        </div>
        <div className="min-w-0">
          <h3 className="text-title-2-semibold text-text-primary">{positionName}</h3>
          <p className="text-body-regular text-text-secondary">Arcana {arcanaNumber}: {arcana.name}</p>
          {aspectType && (
            <span className="mt-2 inline-flex rounded-full border border-border-button-default bg-background-primary-default px-3 py-1 text-caption-1-medium text-text-secondary">
              {aspectType.replace(/([A-Z])/g, ' $1').trim().replace(/^./, match => match.toUpperCase())}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-6 p-4 sm:p-6">
        <section className="flex flex-col gap-2">
          <h4 className="text-headline-medium text-text-primary">General Meaning</h4>
          <p className="text-body-regular text-text-secondary">{arcana.description}</p>
        </section>
        {matrixInterpretation && (
          <section className="flex flex-col gap-4">
            <h4 className="text-headline-medium text-text-primary">Matrix of Destiny Interpretation</h4>
            <div className="grid gap-4 lg:grid-cols-2">
              {[
                ['Overview', matrixInterpretation.general],
                ['Strengths', matrixInterpretation.positive],
                ['Challenges', matrixInterpretation.challenge],
                ['Guidance', matrixInterpretation.advice],
              ].map(([title, text]) => (
                <div key={title} className="flex flex-col gap-2 rounded-3xl border border-border-button-default bg-background-secondary-default p-5">
                  <h5 className="text-body-medium text-text-primary">{title}</h5>
                  <p className="text-body-regular text-text-secondary">{text}</p>
                </div>
              ))}
            </div>
          </section>
        )}
        {!matrixInterpretation && aspectType === null && (
          <div className="flex flex-col gap-2 rounded-3xl border border-border-button-default bg-background-secondary-default p-5">
            <h5 className="text-body-medium text-text-primary">Foundational Element</h5>
            <p className="text-body-regular text-text-secondary">
              This position represents a foundational element in your Matrix of Destiny.
              While specific interpretations for this aspect are still being developed,
              the general arcana meaning above provides valuable insight into this energy in your life.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MatrixInterpretationPanel;