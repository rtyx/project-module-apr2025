#!/bin/bash
# Render Mermaid diagrams to PNG using mmdc (Mermaid CLI)
# This script renders all .mmd files in the images/ directory to PNG format

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if mmdc is installed
if ! command -v mmdc &> /dev/null; then
    echo -e "${RED}Error: mmdc (Mermaid CLI) is not installed.${NC}"
    echo "Install it with: npm install -g @mermaid-js/mermaid-cli"
    exit 1
fi

# Set the diagrams directory
DIAGRAMS_DIR="images"
OUTPUT_DIR="$DIAGRAMS_DIR"

echo -e "${BLUE}🎨 Rendering Mermaid diagrams to PNG...${NC}"
echo "Source directory: $DIAGRAMS_DIR"
echo "Output directory: $OUTPUT_DIR"
echo ""

# Create output directory if it doesn't exist
mkdir -p "$OUTPUT_DIR"

# Counter for processed files
processed=0
errors=0

# Find all .mmd files and render them
for mmd_file in "$DIAGRAMS_DIR"/*.mmd; do
    if [ -f "$mmd_file" ]; then
        # Get the base name without extension
        base_name=$(basename "$mmd_file" .mmd)
        png_file="$OUTPUT_DIR/${base_name}.png"
        
        echo -e "${YELLOW}Processing: $base_name.mmd${NC}"
        
        # Render the diagram with 2x scale for better quality
        if mmdc -i "$mmd_file" -o "$png_file" -s 2 -w 2048 -H 1536 --backgroundColor white; then
            echo -e "  ${GREEN}✅ Generated: $base_name.png${NC}"
            ((processed++))
        else
            echo -e "  ${RED}❌ Failed to render: $base_name.mmd${NC}"
            ((errors++))
        fi
    fi
done

echo ""
echo -e "${BLUE}📊 Rendering Summary:${NC}"
echo -e "  ${GREEN}Successfully processed: $processed diagrams${NC}"
if [ $errors -gt 0 ]; then
    echo -e "  ${RED}Errors: $errors diagrams${NC}"
fi

# List all generated PNG files
echo ""
echo -e "${BLUE}📁 Generated PNG files:${NC}"
for png_file in "$OUTPUT_DIR"/*.png; do
    if [ -f "$png_file" ]; then
        file_size=$(du -h "$png_file" | cut -f1)
        echo -e "  ${GREEN}📄 $(basename "$png_file") (${file_size})${NC}"
    fi
done

echo ""
if [ $errors -eq 0 ]; then
    echo -e "${GREEN}🎉 All diagrams rendered successfully!${NC}"
    exit 0
else
    echo -e "${RED}⚠️  Some diagrams failed to render. Check the errors above.${NC}"
    exit 1
fi