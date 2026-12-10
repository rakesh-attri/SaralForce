# Graph Report - sf-object-creator  (2026-12-10)

## Corpus Check
- 289 files · ~439,712 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: .css 4, (none) 3, .csv 1)

## Summary
- 3247 nodes · 10615 edges · 99 communities (98 shown, 1 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 474 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6390fd13`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- release-sandboxes.js
- deploy.js
- app-tabs.js
- object-creator.js
- App
- release.js
- release-ui.js
- useFfSession
- import.js
- llm-stream.test.js
- records.js
- core/org-guide.js
- metadata-views.js
- metadata-soap.js
- dev-server.js
- access-data.js
- SaralForce browser extension
- report-spec.js
- tour-runner.js
- log-profile.js
- flow-story.js
- deploy-api.js
- tabs/org-guide.js
- ai-builder.test.js
- ai-flows-ui.js
- llm.js
- mock-release.js
- release-impact.js
- omnistudio.js
- metadata-xml.js
- code-ai.js
- manifest.json
- metadata-new.js
- metadata-templates.js
- object-builder-rules.js
- release-deploy.js
- builder-fixes.test.js
- coverage-run.js
- tabs/metadata.js
- sharing-compare.js
- handbook-plus.js
- ai-builder-ui.js
- soql-complete.js
- ai-usage.js
- metadata-deploy.js
- metadata-save.js
- ref_node_assert
- package.json
- ai.js
- tabs/access.js
- tabs/soql.js
- tabs/release-history.js
- docs/FEATURES.md
- cmdt-data.js
- compKey
- button.js
- code-outline.js
- metadata-quality.js
- ai-builder-api.js
- handbook-export.js
- mock-analytics.js
- api.js
- OptionsApp
- plan-fields.js
- plan-editor-ui.js
- core/access.js
- ai-fallback.test.js
- github.js
- package.js
- queryAll
- mock-omni.js
- readme-screenshots.js
- with
- background.js
- theme.js
- Verified bugs in v1.6.0
- runApiNamesToggle
- showcase.js
- SaralForce Privacy Policy
- messaging.js
- inspector.js
- analytics-api.js
- list-view.js
- mock-sandboxes.js
- index.js
- apex-lint.js
- scripts
- copy-react.cjs
- mock-github.js
- mock-access-metadata.js
- mock-flows.js
- visual-snapshots.js
- XML
- github-settings.js
- sessionError
- inspector.js
- dashboard.js
- zone-date.js
- unused.js

## God Nodes (most connected - your core abstractions)
1. `App` - 98 edges
2. `DeployView()` - 69 edges
3. `useFfSession()` - 60 edges
4. `HistoryView()` - 55 edges
5. `escapeSoqlString()` - 50 edges
6. `safeCopyText()` - 49 edges
7. `confirmDialog()` - 47 edges
8. `queryAll()` - 45 edges
9. `downloadText()` - 44 edges
10. `bytesToText()` - 42 edges

## Surprising Connections (you probably didn't know these)
- `finish()` --indirect_call--> `ctx()`  [INFERRED]
  addon/core/ai-builder/engine.js → test/unit/manual-steps.test.js
- `No analytics, no backend, no data sharing` --semantically_similar_to--> `Safety, privacy and limits`  [INFERRED] [semantically similar]
  PRIVACY.md → docs/FEATURES.md
- `statusOf()` --calls--> `classifyComponents()`  [EXTRACTED]
  test/unit/compare-indent.test.js → addon/core/deploy.js
- `docs/FEATURES.md` --references--> `Getting around (launcher, tool bar, tours)`  [EXTRACTED]
  README.md → docs/FEATURES.md
- `applyZip()` --calls--> `assembleParentFile()`  [EXTRACTED]
  scripts/mock-release.js → addon/core/deploy.js

## Import Cycles
- 2-file cycle: `addon/inspector.js -> addon/utils.js -> addon/inspector.js`
- 2-file cycle: `addon/inspector/tabs/metadata-new.js -> addon/inspector/tabs/metadata-views.js -> addon/inspector/tabs/metadata-new.js`

## Hyperedges (group relationships)
- **v2.0 phased plan** — docs_v2_plan_phase0, docs_v2_plan_phase1, docs_v2_plan_phase2, docs_v2_plan_phase3, docs_v2_plan_phase4 [EXTRACTED 0.95]
- **HTML pages sharing React + SLDS stack** — addon_object_creator, addon_options, test_smoke, addon_react, addon_react_dom, addon_styles_slds_slds [EXTRACTED 1.00]
- **SandShift release flow** — readme_sandshift, readme_package_xml_basket, readme_sandbox_studio, readme_omnistudio [INFERRED 0.65]
- **Privacy and legal docs** — privacy, third_party_notices, docs_features_safety_privacy [INFERRED 0.75]

## Communities (99 total, 1 thin omitted)

### Community 0 - "release-sandboxes.js"
Cohesion: 0.06
Nodes (102): baseUsername(), addIds(), ageDays(), ageTone(), asList(), backupMatchesOrg(), endpointKind(), flowOutsideReasons() (+94 more)

### Community 1 - "deploy.js"
Cohesion: 0.05
Nodes (77): ALL_TYPES, arr(), assembleParentFile(), briefDiff(), buildDeployEntries(), changesForPrompt(), CHILD_TAGS, CHILD_TYPES (+69 more)

### Community 2 - "app-tabs.js"
Cohesion: 0.09
Nodes (60): escapeSoqlString(), bestTabSetting(), explainTabAccess(), tabAccessReport(), accessPermissionSet(), ensureTabVisibleForUser(), grantObject(), idList() (+52 more)

### Community 3 - "object-creator.js"
Cohesion: 0.05
Nodes (50): buildChatEntry(), CHAT_HISTORY_LIMIT, chatTime(), chatToState(), INTERRUPTED_DEPLOY_MSG, loadChatHistory(), loadInspectorState(), loadPersistedState() (+42 more)

### Community 4 - "App"
Cohesion: 0.07
Nodes (3): escapeSoqlString(), App, isGuestProfile()

### Community 5 - "release.js"
Cohesion: 0.09
Nodes (43): AUDIT_PHRASES, auditDelete(), auditPermissionEdits(), buildChanges(), changeCounts(), inRange(), sourceMemberDeletes(), trustedDate() (+35 more)

### Community 6 - "release-ui.js"
Cohesion: 0.09
Nodes (53): permissionHolders(), allTypes(), compareCounts(), dependencyGaps(), otherTypes(), TYPE_PRESETS, describeSharingDiff(), markUnreadSharing() (+45 more)

### Community 7 - "useFfSession"
Cohesion: 0.12
Nodes (47): INSPECTOR_TABS, TAB_ROW2, logsAskLlm(), ffFmtRelative(), fmtDateTime(), fmtNum(), fmtSfCell(), kickSfTzFetch() (+39 more)

### Community 8 - "import.js"
Cohesion: 0.08
Nodes (59): countCsvRecords(), endOfFirstRecord(), mergeCsvChunks(), normalizeLocator(), csvEscape(), decodeCsvBytes(), guardFormula(), parseCsv() (+51 more)

### Community 9 - "llm-stream.test.js"
Cohesion: 0.11
Nodes (23): n(), usageFromClaude(), usageFromGemini(), usageFromOpenAI(), CLAUDE_DEFAULT_MODEL, ClaudeProvider, headers(), stopReasonError() (+15 more)

### Community 10 - "records.js"
Cohesion: 0.12
Nodes (32): apiVersion, _ffApiMode, ffApiModeOf(), ffApiPath(), ffAutoApi(), _ffDescribeCache, ffDescribeObject(), ffIsApiMissError() (+24 more)

### Community 11 - "core/org-guide.js"
Cohesion: 0.10
Nodes (42): layoutGraph(), noOverlap(), sizeOf(), wrapText(), aiInputFor(), anchor(), apexFacts(), areaRanking() (+34 more)

### Community 12 - "metadata-views.js"
Cohesion: 0.21
Nodes (27): fileIcon(), fileLabel(), ALL_EVENTS, ApexView(), AURA_EXT, AURA_ORDER, AuraView(), byId() (+19 more)

### Community 13 - "metadata-soap.js"
Cohesion: 0.15
Nodes (30): matchProfileFullName(), buildLayoutItem(), CUSTOMLINK_AFTER, ensureLayoutCustomLinks(), findLayoutItemTemplate(), fixCustomLinksWithFields(), layoutNeedsRepair(), pickLayoutFieldColumn() (+22 more)

### Community 14 - "dev-server.js"
Cohesion: 0.05
Nodes (54): accountHistory, accounts, addonDir, apexClasses, api(), appliedTabs, contacts, coverage (+46 more)

### Community 15 - "access-data.js"
Cohesion: 0.19
Nodes (22): combineAccess(), RISKY_PERMISSIONS, soqlIdList(), capped(), fieldPermRows(), loadCompareData(), loadPermSetList(), loadPermSetsWithPerms() (+14 more)

### Community 16 - "SaralForce browser extension"
Cohesion: 0.06
Nodes (43): abortError(), AUTH_FORBIDDEN, createSfClient(), request(), delay(), firstCode(), firstMessage(), formatSalesforceErrors() (+35 more)

### Community 17 - "report-spec.js"
Cohesion: 0.14
Nodes (26): reportKind, arr(), CHART_FROM_SF, CHART_TYPES, chartRowsFromRun(), chartTypeFromSalesforce(), columnsFromDescribe(), COMMON_DURATIONS (+18 more)

### Community 18 - "tour-runner.js"
Cohesion: 0.13
Nodes (34): compareVersions(), isTourDone(), lastSeenVersion(), markTourDone(), markVersionSeen(), pendingReleaseNotes(), resetTours(), save() (+26 more)

### Community 19 - "log-profile.js"
Cohesion: 0.09
Nodes (33): APEX_LOG_LEVELS, buildExecuteAnonymousEnvelope(), CATEGORIES, categoryLevel(), editorLine(), LEVEL_ORDER, nilOrText(), outdent() (+25 more)

### Community 20 - "flow-story.js"
Cohesion: 0.13
Nodes (35): actionText(), asList(), ELEMENT_KEYS, elementsOf(), flowKind(), flowStory(), flowSummary(), ICON (+27 more)

### Community 21 - "deploy-api.js"
Cohesion: 0.15
Nodes (28): chunk(), keepListRow(), reportSessionExpired(), validateInSalesforce(), cancelDeploy(), connFor(), ctxFor(), currentOrgConn() (+20 more)

### Community 22 - "tabs/org-guide.js"
Cohesion: 0.08
Nodes (57): handbookPrompt(), businessPrompt(), eli5Batches(), askOrg(), orgGuideBusiness(), orgGuideEli5(), COMMON_OBJECTS, idList() (+49 more)

### Community 23 - "ai-builder.test.js"
Cohesion: 0.12
Nodes (29): builderSystem(), builderUser(), buildStep(), contextFor(), finish(), GUESS, MAX_QUESTIONS, mergeQuestions() (+21 more)

### Community 24 - "ai-flows-ui.js"
Cohesion: 0.05
Nodes (86): addRecent(), AiFlows(), condText(), errText(), FixIt(), FlowChat(), FlowView(), k() (+78 more)

### Community 25 - "llm.js"
Cohesion: 0.10
Nodes (37): abortError(), AI_LEAN_KEY, AI_LIMIT_KEY, AI_REUSE_KEY, aiBigLimit(), aiBudget(), aiLean(), aiReuse() (+29 more)

### Community 26 - "mock-release.js"
Cohesion: 0.08
Nodes (46): splitParentFile(), dataMapperFiles(), omniProcessFiles(), applyZip(), baseObject(), comp(), critRule(), deployResultXml() (+38 more)

### Community 27 - "release-impact.js"
Cohesion: 0.14
Nodes (35): mergeMembers(), typeLabel(), codeMentions(), flowDeleteReport(), groupRefs(), IMPACT_TYPES, impactForPrompt(), impactVerdict() (+27 more)

### Community 28 - "omnistudio.js"
Cohesion: 0.05
Nodes (102): addPath(), buildModel(), checkSample(), counts(), decodeXml(), diffCsvRows(), diffDataMappers(), diffSummary() (+94 more)

### Community 29 - "metadata-xml.js"
Cohesion: 0.14
Nodes (30): buildAnyFieldXml(), buildCompactLayoutXml(), buildFieldXml(), buildLayoutXml(), buildListMetadataBody(), buildListViewXml(), buildObjectXml(), buildProfileXml() (+22 more)

### Community 30 - "code-ai.js"
Cohesion: 0.36
Nodes (11): AURA_FILES, balanced(), checkCodeBundle(), classRole(), clean(), codeOnly(), expectedPaths(), fileFor() (+3 more)

### Community 31 - "manifest.json"
Cohesion: 0.06
Nodes (33): action, default_icon, default_title, background, service_worker, type, commands, open-object-creator (+25 more)

### Community 32 - "metadata-new.js"
Cohesion: 0.12
Nodes (23): AURA_ORDER, bundleCreateOrder(), hasSecurityEnforced(), isSecurityEnforcedError(), securityEnforcedToUserMode(), AURA_INTERFACES, LWC_TEMPLATE_TARGETS, TEMPLATES_NEEDING_OBJECT (+15 more)

### Community 33 - "metadata-templates.js"
Cohesion: 0.19
Nodes (25): APEX_TEMPLATES, apexClassSource(), apexController(), apexControllerTest(), apexTriggerSource(), AURA_TEMPLATES, auraFiles(), buildDraft() (+17 more)

### Community 34 - "object-builder-rules.js"
Cohesion: 0.13
Nodes (30): API_NAME_MAX_BASE, DEFAULT_AUTONUMBER_FORMAT, FIELD_TYPE_ALIASES, FIELD_TYPE_VALUES, FIELD_TYPES, findBalancedEnd(), firstObjectIn(), FORMULA_WORDS (+22 more)

### Community 35 - "release-deploy.js"
Cohesion: 0.09
Nodes (53): analyzePlan(), apexLoopIssues(), apiVersionOf(), hardcodedIds(), isTestClass(), overwriteRisks(), sizeProblems(), stripComments() (+45 more)

### Community 36 - "builder-fixes.test.js"
Cohesion: 0.11
Nodes (10): CHAT_HISTORY_KEY, isDuplicateError(), isRelationshipCollisionError(), isSfId(), PROFILE_ALIASES, relationshipCollisionName(), doc, El (+2 more)

### Community 37 - "coverage-run.js"
Cohesion: 0.17
Nodes (22): abortableItems(), coverageLineMap(), coveringTestClasses(), extractMethodSource(), groupTestResults(), isSfId(), nextPoll(), parseStackTrace() (+14 more)

### Community 38 - "tabs/metadata.js"
Cohesion: 0.11
Nodes (30): explainMetadata(), AnalysisReport(), analysisSectionKind(), parseAnalysisSections(), listCmdtTypes(), ffGetObjects(), recordsListObjects(), currentHost() (+22 more)

### Community 39 - "sharing-compare.js"
Cohesion: 0.19
Nodes (19): ACCESS, buildSharingPageMatrix(), differs(), objOfKey(), SETTING_LABELS, settingLabel(), settingsFromXml(), SHARE_MODEL (+11 more)

### Community 40 - "handbook-plus.js"
Cohesion: 0.16
Nodes (26): storyText(), An, accessSummary(), askContext(), asList(), buildChecklist(), changesSince(), checklistProgress() (+18 more)

### Community 41 - "ai-builder-ui.js"
Cohesion: 0.11
Nodes (34): AIB_HISTORY_KEY, AIB_HISTORY_LIMIT, loadBuilds(), readAll(), removeBuild(), saveBuild(), restoreSession(), AiBuilder() (+26 more)

### Community 42 - "soql-complete.js"
Cohesion: 0.15
Nodes (24): applyCompletion(), childObjectFor(), clauseAt(), CLAUSES, closeParenAfter(), fieldItems(), KEYWORDS_AFTER, maskNested() (+16 more)

### Community 43 - "ai-usage.js"
Cohesion: 0.10
Nodes (50): bare(), costOf(), formatCost(), PRICE_OVERRIDES_KEY, priceFor(), PRICES, PRICES_CHECKED, addToTotals() (+42 more)

### Community 44 - "metadata-deploy.js"
Cohesion: 0.17
Nodes (23): auraMeta(), classMeta(), compileErrorText(), draftPackage(), draftTestOptions(), esc(), isTest(), PACKAGE_KINDS (+15 more)

### Community 45 - "metadata-save.js"
Cohesion: 0.17
Nodes (25): lintText(), AURA_SUFFIX, auraPath(), changedFiles(), CONTAINER_MEMBER, containerName(), EDITABLE_KINDS, editDraftFromSource() (+17 more)

### Community 46 - "ref_node_assert"
Cohesion: 0.21
Nodes (4): cleanDetail(), friendlyError(), RULES, statusOf()

### Community 47 - "package.json"
Cohesion: 0.09
Nodes (28): dependencies, react@^18.2.0, react-dom@^18.2.0, description, devDependencies, eslint@^9.39.5, eslint-plugin-react-hooks@^5.2.0, globals@^15.15.0 (+20 more)

### Community 48 - "ai.js"
Cohesion: 0.15
Nodes (27): AI_CODE_KINDS, PROMPT_SENSITIVE_TYPES, askAiJson(), apexList(), bundleForPrompt(), checkLwcBundle(), mergeRevision(), normalizeBundleReply() (+19 more)

### Community 49 - "tabs/access.js"
Cohesion: 0.13
Nodes (20): effectiveAccess(), permSetDisplayName(), summarizeRiskyAccess(), loadPermFieldNames(), objectPermRows(), riskyAssignments(), userPermSources(), ACCESS_EMPTY (+12 more)

### Community 50 - "tabs/soql.js"
Cohesion: 0.08
Nodes (42): apexErrorForAi(), fixDropsCode(), fixSummary(), norm(), sfConn, explainSoql(), suggestSoqlFix(), appTabsResolveCurrentUserId() (+34 more)

### Community 51 - "tabs/release-history.js"
Cohesion: 0.10
Nodes (61): chunkMembers(), classifyComponents(), componentsFromZip(), fileWeight(), membersFromKeys(), presetTypes(), splitKey(), DRIFT_LABELS (+53 more)

### Community 52 - "docs/FEATURES.md"
Cohesion: 0.12
Nodes (24): docs/FEATURES.md, Access (Compare, Sharing, Risky access, Approvals), API Explorer, App Tab Manager, Code Coverage, Metadata draft editor and Check compile, Export (Data API / Bulk API 2.0), Import (+16 more)

### Community 53 - "cmdt-data.js"
Cohesion: 0.21
Nodes (23): CMDT_FIELD_TYPES, cmdtRecordXml(), cmdtTypeXml(), createMetadataBody(), deleteMetadataBody(), esc(), mergedRecord(), parseCreateResult() (+15 more)

### Community 54 - "compKey"
Cohesion: 0.13
Nodes (21): compKey(), analyzeFailures(), CATEGORIES, classifyProblem(), failuresPromptText(), groupText(), NO_NAMED_FIX(), NO_NAMED_WHY() (+13 more)

### Community 55 - "button.js"
Cohesion: 0.20
Nodes (23): applyLauncherPos(), clampPx(), closeSidebar(), closeUserPopup(), createButton(), defaultPx(), dismissLauncherTip(), fetchUserCard() (+15 more)

### Community 56 - "code-outline.js"
Cohesion: 0.23
Nodes (18): apexOutline(), attrs(), auraOutline(), countAll(), depthAt(), FORMULA_WORDS, formulaFields(), formulaFunctions() (+10 more)

### Community 57 - "metadata-quality.js"
Cohesion: 0.19
Nodes (20): DUP_KEYS, duplicateGroups(), fmtNum(), isBlank(), norm(), NUMERIC, profileFields(), qualityFields() (+12 more)

### Community 58 - "ai-builder-api.js"
Cohesion: 0.12
Nodes (39): listViewXml(), coerceValue(), isSfId(), normalizeRecordSpec(), activeUsers(), allObjects(), cache, createRow() (+31 more)

### Community 59 - "handbook-export.js"
Cohesion: 0.19
Nodes (20): arrowPath(), DIAGRAM_KINDS, diagramSvg(), EDGE, esc(), legendKinds(), shapePath(), anchor() (+12 more)

### Community 60 - "mock-analytics.js"
Cohesion: 0.12
Nodes (25): aggValue(), analyticsLlm(), analyticsRest(), analyticsSoap(), analyticsState(), answersOf(), cell(), COLS (+17 more)

### Community 61 - "api.js"
Cohesion: 0.29
Nodes (17): addHistory(), apiLinks(), byteSize(), formatXml(), METHODS, normalizePath(), prettyBody(), REST_PRESETS (+9 more)

### Community 62 - "OptionsApp"
Cohesion: 0.07
Nodes (40): setShowUsageToast(), openInspectorInNewTab(), CELEBRATE_VARIANT_KEY, CELEBRATE_VARIANTS, checkOrigins(), checkProviderNetworkAccess(), effectiveBaseUrl(), ensureProviderAccess() (+32 more)

### Community 63 - "plan-fields.js"
Cohesion: 0.30
Nodes (10): describeFieldType(), describeToProposal(), EXISTING_EDITABLE, existingFieldChanges(), fieldDefaults(), fieldDetailSummary(), NEEDS_DETAILS, permissionSetNameFor() (+2 more)

### Community 64 - "plan-editor-ui.js"
Cohesion: 0.20
Nodes (18): Check(), csv(), Dependencies(), ExistingFieldDetails(), FEATURES, FieldDetails(), FieldSuggest(), Input() (+10 more)

### Community 65 - "core/access.js"
Cohesion: 0.12
Nodes (36): ACCESS, baseColumnLabels(), buildCompareMatrix(), buildRoleGroupMatrix(), CHILD_ACCESS, columnLabels(), COMPARE_PARTS, decodeXml() (+28 more)

### Community 66 - "ai-fallback.test.js"
Cohesion: 0.19
Nodes (10): allFailedMessage(), COOLDOWN_MS, endpointOrder(), failoverReason(), abortError(), FreeTestProvider, resetFreeState(), state (+2 more)

### Community 67 - "github.js"
Cohesion: 0.28
Nodes (13): base64ToBytes(), bytesToBase64(), branchSha(), commitFiles(), gh(), listBranches(), listPaths(), openPullRequest() (+5 more)

### Community 68 - "package.js"
Cohesion: 0.13
Nodes (12): addonDir, centrals, centralSize, distDir, end, EXCLUDE, listFiles(), locals (+4 more)

### Community 69 - "queryAll"
Cohesion: 0.13
Nodes (31): childLists(), historyRows(), historySource(), nameFieldOf(), NAMELESS, parentLinks(), parentNameField(), parentNameQuery() (+23 more)

### Community 70 - "mock-omni.js"
Cohesion: 0.18
Nodes (18): BOOL_TAGS, dataMapperRecords(), dataMappers(), dataMapperXml(), esc(), flat(), formula(), item() (+10 more)

### Community 71 - "readme-screenshots.js"
Cohesion: 0.15
Nodes (21): click(), clickable(), first(), FROZEN_TIME, main(), measureSpots(), metadataItem(), newPage() (+13 more)

### Community 72 - "with"
Cohesion: 0.12
Nodes (16): runs-on, steps, jobs, check, name, on, pull_request, push (+8 more)

### Community 73 - "background.js"
Cohesion: 0.22
Nodes (7): getAllCookies(), getCookie(), listLoggedInOrgs(), resolveSfHost(), SESSION_COOKIE_DOMAINS, myDomainLabel(), sameOrgDomain()

### Community 74 - "theme.js"
Cohesion: 0.20
Nodes (12): applyTheme(), LABEL, NEXT, nextThemePreference(), resolveTheme(), setThemePreference(), systemPrefersDark(), THEME_KEY (+4 more)

### Community 75 - "Verified bugs in v1.6.0"
Cohesion: 0.19
Nodes (14): Getting around (launcher, tool bar, tours), SaralForce v2.0 Discovery Report, Proposed architecture direction, Verified bugs in v1.6.0, Code health findings, Session id leaked to page sessionStorage, SaralForce v2.0 Plan, Decision: no build step, native ES modules (+6 more)

### Community 76 - "runApiNamesToggle"
Cohesion: 0.13
Nodes (19): apiFieldKind(), apiNamesToast(), buildApiChip(), buildApiKindChip(), copyApiText(), copyTextPlain(), deepElements(), ensureApiNamesStyle() (+11 more)

### Community 77 - "showcase.js"
Cohesion: 0.15
Nodes (22): CHAPTERS, FEATURES, forPersona(), PERSONAS, searchFeatures(), STOP, TAB_LABELS, UNRELEASED_FEATURES (+14 more)

### Community 78 - "SaralForce Privacy Policy"
Cohesion: 0.18
Nodes (11): goodbye.html (uninstall farewell page), Feature highlights section and reinstall CTA, Uninstall feedback form (redacts secrets, POSTs to configured endpoint), Safety, privacy and limits, Settings and AI providers (Free test provider), SaralForce Privacy Policy, Policy: AI features run only on click, using user-supplied provider key, What the extension accesses (sid cookie, org data, LLM key) (+3 more)

### Community 79 - "messaging.js"
Cohesion: 0.25
Nodes (12): getParentOrigin(), isFromTrustedParent(), isLoopbackOrigin(), isSalesforceOrigin(), isTrustedFrameOrigin(), postToParent(), queryHostRecord(), runningAsExtensionPage() (+4 more)

### Community 80 - "inspector.js"
Cohesion: 0.24
Nodes (13): defaultApiVersion, getMyDomain(), startSalesforceLogin(), Constants, getBrowserType(), getClientId(), getExtensionId(), getPKCEParameters() (+5 more)

### Community 81 - "analytics-api.js"
Cohesion: 0.13
Nodes (23): ACCESS_TYPES, findShareTarget(), folderApiName(), normalizeFolderSpec(), reportFolderKind, SHARE_TYPES, dashboardContext(), folderApply() (+15 more)

### Community 82 - "list-view.js"
Cohesion: 0.21
Nodes (14): LIST_OPERATORS, LIST_SCOPES, listViewApiName(), listViewKind, listViewSoql(), listViewToken(), normalizeListViewSpec(), quote() (+6 more)

### Community 83 - "mock-sandboxes.js"
Cohesion: 0.40
Nodes (9): addSandboxChecklistMock(), body(), bulkJobs, iso(), newProc(), reset(), resetSandboxes(), sandboxRest() (+1 more)

### Community 84 - "index.js"
Cohesion: 0.11
Nodes (22): groupKind, list(), normalizeGroupSpec(), str(), HANDOFF_KINDS, AREAS, KINDS, API_NAME_RE (+14 more)

### Community 85 - "apex-lint.js"
Cohesion: 0.36
Nodes (10): argCount(), closeParen(), FAKE_APIS, lineOf(), LINT_MAX_CHARS, lintApex(), lintFiles(), lintLwcJs() (+2 more)

### Community 86 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, copy-react, dev, lint, package, readme-shots, snapshots, test

### Community 87 - "copy-react.cjs"
Cohesion: 0.25
Nodes (5): addonDir, files, fs, nodeModulesDir, path

### Community 88 - "mock-github.js"
Cohesion: 0.43
Nodes (5): githubState(), mockGithub(), resetGithub(), seed(), sha()

### Community 89 - "mock-access-metadata.js"
Cohesion: 0.43
Nodes (6): accessTables(), iso(), metadataTables(), permissionSetDescribe, PERMS, perms()

### Community 90 - "mock-flows.js"
Cohesion: 0.24
Nodes (8): addFlowDescribes(), flows, flowsLlm(), flowsRest(), pick(), PLANS, sampleOf(), SPECS

### Community 91 - "visual-snapshots.js"
Cohesion: 0.13
Nodes (10): [cmd, a, b], FROZEN_TIME, root, shotsDir, TABS, THEMES, files, inspectorDir (+2 more)

### Community 92 - "XML"
Cohesion: 0.40
Nodes (3): XML, parseResponse(), buildRequest()

### Community 93 - "github-settings.js"
Cohesion: 0.53
Nodes (5): GITHUB_ORIGIN, saveGithubConfig(), testGithub(), GitHubCard(), requestAccess()

### Community 95 - "inspector.js"
Cohesion: 0.11
Nodes (38): isLogTruncated(), applyDefaultLimit(), escapeSoqlLike(), FORMAT_MAJORS, FORMAT_MINORS, maskNested(), maskStrings(), soqlFromObject() (+30 more)

### Community 96 - "dashboard.js"
Cohesion: 0.23
Nodes (12): COMPONENT_TYPES, dashboardApiName(), dashboardKind, dashboardPackageXml(), dashboardXml(), findReport(), normalizeDashboardSpec(), xmlEsc() (+4 more)

### Community 97 - "zone-date.js"
Cohesion: 0.50
Nodes (7): dateInZone(), daysAgoInZone(), offsetAt(), parts(), whenInZone(), zoneMidnight(), now

### Community 98 - "unused.js"
Cohesion: 0.43
Nodes (5): pct(), rankUnused(), UNUSED_LEVELS, unusedCounts(), unusedVerdict()

## Knowledge Gaps
- **44 isolated node(s):** `RFC-4180`, `sessionError`, `Access (Compare, Sharing, Risky, Approvals)`, `API Explorer`, `Code Coverage` (+39 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 617 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `apiVersion` connect `records.js` to `release-sandboxes.js`, `app-tabs.js`, `object-creator.js`, `release.js`, `useFfSession`, `import.js`, `metadata-views.js`, `access-data.js`, `deploy-api.js`, `ai-flows-ui.js`, `release-impact.js`, `omnistudio.js`, `release-deploy.js`, `coverage-run.js`, `tabs/metadata.js`, `metadata-deploy.js`, `metadata-save.js`, `tabs/soql.js`, `cmdt-data.js`, `ai-builder-api.js`, `api.js`, `queryAll`, `inspector.js`, `analytics-api.js`, `inspector.js`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `DeployView()` (e.g. with `bytesToText()` and `FFBadge()`) actually correct?**
  _`DeployView()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4180`, `sessionError`, `Access (Compare, Sharing, Risky, Approvals)` to the rest of the system?**
  _44 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `release-sandboxes.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05537948290241868 - nodes in this community are weakly interconnected._
- **Why does `Architecture layout` connect `object-creator.js` to `ai-fallback.test.js`, `useFfSession`, `background.js`, `inspector.js`, `SaralForce browser extension`, `button.js`, `OptionsApp`, `manifest.json`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `deploy.js` be split into smaller, more focused modules?**
  _Cohesion score 0.045628284758719544 - nodes in this community are weakly interconnected._
- **Why does `hasValidConfig()` connect `tabs/org-guide.js` to `metadata-new.js`, `object-creator.js`, `App`, `coverage-run.js`, `tabs/metadata.js`, `useFfSession`, `release-ui.js`, `theme.js`, `metadata-views.js`, `ai.js`, `tabs/access.js`, `tabs/soql.js`, `log-profile.js`, `llm.js`, `metadata-quality.js`, `OptionsApp`, `inspector.js`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._