/**
 * Cart Cleanup Job
 * 
 * Removes abandoned guest carts older than 90 days to maintain database hygiene
 * and comply with data retention best practices.
 * 
 * Run via: npm run cleanup:carts
 * Or schedule with cron: 0 2 * * * (daily at 2 AM)
 */

import { db } from '@/db';
import { cart } from '@/db/schema';
import { and, isNull, lte, sql } from 'drizzle-orm';
import { logger } from '@/lib/logger';

const CART_RETENTION_DAYS = 90;

async function cleanupAbandonedCarts() {
  try {
    logger.info('Starting abandoned cart cleanup job...');
    
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - CART_RETENTION_DAYS);
    
    // Count affected rows before deletion
    const countBefore = await db
      .select({ count: sql<number>`count(*)` })
      .from(cart)
      .where(
        and(
          isNull(cart.userId),
          lte(cart.updatedAt, cutoffDate)
        )
      );
    
    const deletedCount = countBefore[0]?.count || 0;
    
    // Delete guest carts (no userId) older than retention period
    if (deletedCount > 0) {
      await db
        .delete(cart)
        .where(
          and(
            isNull(cart.userId),
            lte(cart.updatedAt, cutoffDate)
          )
        );
    }
    
    logger.info({ 
      deletedCount, 
      cutoffDate: cutoffDate.toISOString(),
      retentionDays: CART_RETENTION_DAYS 
    }, 'Abandoned cart cleanup completed');
    
    return { success: true, deletedCount };
  } catch (error) {
    logger.error({ error }, 'Cart cleanup job failed');
    throw error;
  }
}

// Run if executed directly
if (require.main === module) {
  cleanupAbandonedCarts()
    .then((result) => {
      console.log(`✓ Cleanup completed: ${result.deletedCount} carts removed`);
      process.exit(0);
    })
    .catch((error) => {
      console.error('✗ Cleanup failed:', error);
      process.exit(1);
    });
}

export { cleanupAbandonedCarts };
