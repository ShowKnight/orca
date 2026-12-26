// The phone's Sessions rows read the desktop Agents list's verdict title over the catalog's
// conversation name; a bot Home's verdict is the bare "Home", which must not bury the bot's name.
import { expect, it } from 'vitest'
import { BOT_HOME_NAME } from '../../../src/shared/bots/chats/bot-home-of'
import type { HomeAgentEntry } from '../worktree/catalog/home-worktree-info'
import { hostAgents, type AgentListInput } from './agent-list-rows'

const HOST = 'mac-1'
const HOME_WORKSPACE = 'folder:bot-home'
const BOT = { id: 'bot-1', name: 'Reviewer', avatar: null }

function entry(
  paneKey: string,
  fields: {
    conversationName?: string
    verdictTitle?: string
    bot?: HomeAgentEntry['bot']
  } = {}
): HomeAgentEntry {
  return {
    worktreeId: HOME_WORKSPACE,
    workspaceName: fields.bot?.name ?? HOME_WORKSPACE,
    repo: HOME_WORKSPACE,
    branch: '',
    ...(fields.bot ? { bot: fields.bot } : {}),
    agent: {
      paneKey,
      parentPaneKey: null,
      state: 'done',
      agentType: 'codex',
      prompt: '',
      taskTitle: null,
      displayName: null,
      conversationName: fields.conversationName,
      lastAssistantMessage: null,
      toolName: null,
      toolInput: null,
      interrupted: false,
      stateStartedAt: 1,
      updatedAt: 1,
      ...(fields.verdictTitle
        ? {
            activity: {
              listed: true,
              status: 'idle',
              unread: false,
              clearable: false,
              sortAt: 1,
              title: fields.verdictTitle
            }
          }
        : {})
    }
  }
}

function input(agents: HomeAgentEntry[]): AgentListInput {
  return {
    hosts: [{ id: HOST }],
    hostStates: { [HOST]: 'connected' },
    worktreeInfo: {
      [HOST]: { hostId: HOST, totalWorktrees: 1, activeCount: 1, agents }
    },
    now: 2
  }
}

const titles = (agents: HomeAgentEntry[]) =>
  hostAgents(input(agents), HOST).roots.map((row) => row.title)

it('keeps the catalog bot name when the desktop verdict titles a bot Home bare "Home"', () => {
  expect(
    titles([
      entry('pane-home', {
        conversationName: BOT.name,
        verdictTitle: BOT_HOME_NAME,
        bot: BOT
      })
    ])
  ).toEqual([BOT.name])
})

it('keeps a Home the owner renamed themselves', () => {
  expect(
    titles([
      entry('pane-home', {
        conversationName: BOT.name,
        verdictTitle: 'Standup',
        bot: BOT
      })
    ])
  ).toEqual(['Standup'])
})

it('leaves a side chat and a bare "Home" outside any bot as the verdict named them', () => {
  expect(
    titles([
      entry('pane-side', {
        conversationName: BOT.name,
        verdictTitle: 'Follow-up',
        bot: BOT
      }),
      entry('pane-plain', { verdictTitle: BOT_HOME_NAME })
    ])
  ).toEqual(['Follow-up', BOT_HOME_NAME])
})
