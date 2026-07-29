'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { FileWarning } from 'lucide-react';

import { ContextMenu, ContextMenuTrigger } from '@/components/ui/context-menu';
import { cn } from '@/lib/utils';
import type { Finding } from '@/mock-data/findings';
import { ORG_SLUG } from '@/mock-data/sidebar-nav';
import { AssigneeUser } from './assignee-user';
import { CheckTypeBadge, ConfidenceMeter, GroupBadge, ValueCompare } from './badges';
import { FindingContextMenu } from './finding-context-menu';
import { SeveritySelector } from './severity-selector';
import { VerdictSelector } from './verdict-selector';

const passing = (verdictId: string) => verdictId === 'dat' || verdictId === 'da-duyet';

export function FindingLine({
   finding,
   layoutId = false,
   scopeReviewId,
}: {
   finding: Finding;
   layoutId?: boolean;
   scopeReviewId?: string;
}) {
   return (
      <ContextMenu>
         <ContextMenuTrigger asChild>
            <motion.div
               {...(layoutId && { layoutId: `finding-line-${finding.id}` })}
               className="w-full flex items-center justify-start h-11 px-6 hover:bg-sidebar/50"
            >
               <div className="flex items-center gap-0.5 shrink-0">
                  <SeveritySelector severityId={finding.severityId} findingId={finding.id} />
                  <span className="text-sm hidden sm:inline-block text-muted-foreground font-medium w-[52px] truncate shrink-0 mr-0.5 tabular">
                     {finding.ruleCode}
                  </span>
                  <VerdictSelector
                     verdictId={finding.verdictId}
                     findingId={finding.id}
                     scopeReviewId={scopeReviewId}
                  />
               </div>

               <span className="min-w-0 flex items-center justify-start mr-1 ml-0.5 gap-2">
                  <Link
                     href={`/${ORG_SLUG}/reviews/${finding.reviewId}?finding=${finding.id}`}
                     className="text-xs sm:text-sm font-medium sm:font-semibold truncate hover:underline"
                  >
                     {finding.title}
                  </Link>
                  <ValueCompare
                     found={finding.found}
                     expected={finding.expected}
                     ok={passing(finding.verdictId)}
                     className="hidden lg:inline-flex shrink-0"
                  />
               </span>

               <div className="flex items-center justify-end gap-2 ml-auto sm:w-fit shrink-0">
                  <ConfidenceMeter
                     confidence={finding.confidence}
                     className="hidden xl:inline-flex"
                  />
                  <CheckTypeBadge checkTypeId={finding.checkTypeId} className="hidden sm:flex" />
                  <GroupBadge groupId={finding.groupId} className="hidden md:inline-flex" />
                  <span
                     className={cn(
                        'text-xs text-muted-foreground shrink-0 hidden sm:inline-flex items-center gap-1 w-14 justify-end tabular'
                     )}
                  >
                     {finding.page === null ? (
                        <>
                           <FileWarning className="size-3" />
                           n/a
                        </>
                     ) : (
                        `tr. ${finding.page}`
                     )}
                  </span>
                  <AssigneeUser user={finding.assignee} findingId={finding.id} />
               </div>
            </motion.div>
         </ContextMenuTrigger>
         <FindingContextMenu finding={finding} />
      </ContextMenu>
   );
}
