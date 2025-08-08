import { initializeIndices, client } from '../app/lib/elasticsearch/index';

async function setupElasticsearch() {
  try {
    console.log('Setting up Elasticsearch...');
    
    // Test connection
    console.log('Testing Elasticsearch connection...');
    const info = await client.info();
    console.log('✅ Elasticsearch connection successful');
    console.log(`   Version: ${info.version.number}`);
    console.log(`   Cluster: ${info.cluster_name}`);
    
    // Initialize indices
    console.log('Initializing indices...');
    await initializeIndices();
    console.log('✅ Indices initialized successfully');
    
    console.log('🎉 Elasticsearch setup completed successfully!');
    console.log('');
    console.log('Next steps:');
    console.log('1. Run "pnpm elasticsearch:index" to index your data');
    console.log('2. Start your development server with "pnpm dev"');
    console.log('3. Test the search functionality in your application');
    
  } catch (error) {
    console.error('❌ Error setting up Elasticsearch:', error);
    console.log('');
    console.log('Troubleshooting:');
    console.log('1. Make sure Elasticsearch is running');
    console.log('2. Check your ELASTICSEARCH_URL environment variable');
    console.log('3. If using Docker, ensure the container is started');
    console.log('4. For cloud instances, verify credentials and network access');
    process.exit(1);
  } finally {
    // Only close if the client has a close method (regular Elasticsearch client)
    if (typeof client.close === 'function') {
      await client.close();
    }
  }
}

// Run the setup script
if (require.main === module) {
  setupElasticsearch();
}
