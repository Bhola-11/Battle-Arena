/**
 * Battle Arena - Behavior Tree AI Core
 * Modular node-based Decision & Action Tree for fighting game AI agents.
 */

const NodeStatus = {
    SUCCESS: 'SUCCESS',
    FAILURE: 'FAILURE',
    RUNNING: 'RUNNING'
};

class BTNode {
    evaluate(context) {
        return NodeStatus.FAILURE;
    }
}

class BTSequence extends BTNode {
    constructor(children = []) {
        super();
        this.children = children;
    }

    evaluate(context) {
        for (const child of this.children) {
            const status = child.evaluate(context);
            if (status !== NodeStatus.SUCCESS) {
                return status;
            }
        }
        return NodeStatus.SUCCESS;
    }
}

class BTSelector extends BTNode {
    constructor(children = []) {
        super();
        this.children = children;
    }

    evaluate(context) {
        for (const child of this.children) {
            const status = child.evaluate(context);
            if (status !== NodeStatus.FAILURE) {
                return status;
            }
        }
        return NodeStatus.FAILURE;
    }
}

class BTCondition extends BTNode {
    constructor(predicate) {
        super();
        this.predicate = predicate;
    }

    evaluate(context) {
        return this.predicate(context) ? NodeStatus.SUCCESS : NodeStatus.FAILURE;
    }
}

class BTAction extends BTNode {
    constructor(action) {
        super();
        this.action = action;
    }

    evaluate(context) {
        return this.action(context);
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { NodeStatus, BTNode, BTSequence, BTSelector, BTCondition, BTAction };
}
