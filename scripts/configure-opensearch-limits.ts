import { client, INDICES } from '../app/lib/elasticsearch/index';

/**
 * Configure OpenSearch/Elasticsearch index settings to increase limits
 * This script increases the max_result_window to allow pagination beyond 10,000 results
 */
async function configureOpenSearchLimits() {
  try {
    console.log('🔧 Configuring OpenSearch index limits...');
    
    // Test connection first
    const info = await client.info();
    console.log(`✅ Connected to: ${info.cluster_name} (${info.version.number})`);
    
    // New limit - increase from default 10,000 to 50,000
    // This is a reasonable increase that balances functionality with performance
    const newMaxResultWindow = 50000;
    
    console.log(`📊 Setting max_result_window to ${newMaxResultWindow.toLocaleString()} for all indices...`);
    
    // Update settings for artworks index
    if (await client.indexExists(INDICES.ARTWORKS)) {
      await client.updateIndexSettings(INDICES.ARTWORKS, {
        index: {
          max_result_window: newMaxResultWindow
        }
      });
      console.log(`✅ Updated ${INDICES.ARTWORKS} index settings`);
    } else {
      console.log(`⚠️  ${INDICES.ARTWORKS} index does not exist - will be configured when created`);
    }
    
    // Update settings for artists index
    if (await client.indexExists(INDICES.ARTISTS)) {
      await client.updateIndexSettings(INDICES.ARTISTS, {
        index: {
          max_result_window: newMaxResultWindow
        }
      });
      console.log(`✅ Updated ${INDICES.ARTISTS} index settings`);
    } else {
      console.log(`⚠️  ${INDICES.ARTISTS} index does not exist - will be configured when created`);
    }
    
    // Verify the settings were applied
    console.log('\n🔍 Verifying current settings...');
    
    if (await client.indexExists(INDICES.ARTWORKS)) {
      const artworksSettings = await client.getIndexSettings(INDICES.ARTWORKS);
      const artworksLimit = artworksSettings[INDICES.ARTWORKS]?.settings?.index?.max_result_window;
      console.log(`   ${INDICES.ARTWORKS}: max_result_window = ${artworksLimit?.toLocaleString() || 'default (10,000)'}`);
    }
    
    if (await client.indexExists(INDICES.ARTISTS)) {
      const artistsSettings = await client.getIndexSettings(INDICES.ARTISTS);
      const artistsLimit = artistsSettings[INDICES.ARTISTS]?.settings?.index?.max_result_window;
      console.log(`   ${INDICES.ARTISTS}: max_result_window = ${artistsLimit?.toLocaleString() || 'default (10,000)'}`);
    }
    
    console.log('\n🎉 OpenSearch limits configuration completed successfully!');
    console.log('');
    console.log('📈 Impact:');
    console.log(`   • Pagination now supports up to ${newMaxResultWindow.toLocaleString()} results`);
    console.log('   • Your application can now display all 29,993 artworks');
    console.log('   • Performance impact should be minimal for normal use cases');
    console.log('');
    console.log('💡 Note:');
    console.log('   • For very large result sets, consider using scroll API or search_after');
    console.log('   • Monitor performance if you frequently request large page numbers');
    
  } catch (error) {
    console.error('❌ Error configuring OpenSearch limits:', error);
    console.log('');
    console.log('🔧 Troubleshooting:');
    console.log('1. Ensure OpenSearch/Elasticsearch is running and accessible');
    console.log('2. Check your AWS credentials and network connectivity');
    console.log('3. Verify your OpenSearch domain allows index setting updates');
    console.log('4. Try running the setup script first: pnpm elasticsearch:setup');
    
    throw error;
  }
}

// Run the configuration script
if (require.main === module) {
  configureOpenSearchLimits()
    .then(() => {
      process.exit(0);
    })
    .catch((error) => {
      console.error('Script failed:', error);
      process.exit(1);
    });
}

export { configureOpenSearchLimits };
