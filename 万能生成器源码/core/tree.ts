export interface TreeOptions {
  input: string; // Text input where indentation represents structure
  indentStr?: string; // What represents indent in output (e.g. "│  ")
}

interface TreeNode {
  content: string;
  children: TreeNode[];
}

function renderTree(nodes: TreeNode[]): string {
    let output = '';
    const render = (node: TreeNode, prefix: string, isLast: boolean) => {
        output += prefix;
        output += isLast ? '└── ' : '├── ';
        output += node.content + '\n';
        
        const childPrefix = prefix + (isLast ? '    ' : '│   ');
        for (let i = 0; i < node.children.length; i++) {
            render(node.children[i], childPrefix, i === node.children.length - 1);
        }
    };

    for (let i = 0; i < nodes.length; i++) {
        render(nodes[i], '', i === nodes.length - 1);
    }
    return output;
}

export function generateTree(input: string): string {
  const lines = input.split('\n').filter(line => line.trim().length > 0);
  if (lines.length === 0) return '';

  const rootNodes: TreeNode[] = [];
  const stack: { node: TreeNode, indent: number }[] = [];

  for (const line of lines) {
    // Determine indentation (supports spaces and tabs, simplified here to just length)
    const match = line.match(/^(\s*)/);
    const indentStr = match ? match[1] : '';
    const indentLevel = indentStr.length;
    const content = line.trim();
    
    const node: TreeNode = { content, children: [] };

    // Find parent
    while (stack.length > 0 && stack[stack.length - 1].indent >= indentLevel) {
      stack.pop();
    }

    if (stack.length > 0) {
      stack[stack.length - 1].node.children.push(node);
    } else {
      rootNodes.push(node);
    }
    stack.push({ node, indent: indentLevel });
  }

  return renderTree(rootNodes);
}
