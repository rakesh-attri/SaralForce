# Graph Report - sf-object-creator  (2026-12-10)

## Corpus Check
- 289 files · ~440,757 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: .css 4, (none) 3, .csv 1)

## Summary
- 3255 nodes · 10618 edges · 100 communities (98 shown, 2 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 474 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0b5e9f99`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- release-sandboxes.js
- deploy.js
- app-tabs.js
- object-creator.js
- App
- release-deploy.js
- release-ui.js
- useFfSession
- import.js
- llm-stream.test.js
- records.js
- core/org-guide.js
- apex.js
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
- .deployObject
- manifest.json
- bundle-order.test.js
- metadata-templates.js
- object-builder-rules.js
- release-manual.js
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
- export.js
- tabs/release-history.js
- docs/FEATURES.md
- cmdt-data.js
- compKey
- button.js
- core/metadata.js
- metadata-quality.js
- ai-builder-api.js
- handbook-export.js
- mock-analytics.js
- api.js
- OptionsApp
- EmptyState
- ffTakeSnapshot
- core/access.js
- ai-fallback.test.js
- github.js
- package.js
- queryAll
- mock-omni.js
- readme-screenshots.js
- with
- background.js
- analyzers.js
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
- org-guide-data.js
- report-folder.js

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
- `No analytics, no backend, no data sharing` --semantically_similar_to--> `Safety, privacy and limits`  [INFERRED] [semantically similar]
  PRIVACY.md → docs/FEATURES.md
- `finish()` --indirect_call--> `ctx()`  [INFERRED]
  addon/core/ai-builder/engine.js → test/unit/manual-steps.test.js
- `MDAPI` --calls--> `textToBytes()`  [EXTRACTED]
  test/unit/source-format-types.test.js → addon/core/zip.js
- `statusOf()` --calls--> `classifyComponents()`  [EXTRACTED]
  test/unit/compare-indent.test.js → addon/core/deploy.js
- `docs/FEATURES.md` --references--> `Getting around (launcher, tool bar, tours)`  [EXTRACTED]
  README.md → docs/FEATURES.md

## Import Cycles
- 2-file cycle: `addon/inspector.js -> addon/utils.js -> addon/inspector.js`
- 2-file cycle: `addon/inspector/tabs/metadata-new.js -> addon/inspector/tabs/metadata-views.js -> addon/inspector/tabs/metadata-new.js`

## Hyperedges (group relationships)
- **v2.0 phased plan** — docs_v2_plan_phase0, docs_v2_plan_phase1, docs_v2_plan_phase2, docs_v2_plan_phase3, docs_v2_plan_phase4 [EXTRACTED 0.95]
- **HTML pages sharing React + SLDS stack** — addon_object_creator, addon_options, test_smoke, addon_react, addon_react_dom, addon_styles_slds_slds [EXTRACTED 1.00]
- **SandShift release flow** — readme_sandshift, readme_package_xml_basket, readme_sandbox_studio, readme_omnistudio [INFERRED 0.65]
- **Privacy and legal docs** — privacy, third_party_notices, docs_features_safety_privacy [INFERRED 0.75]

## Communities (100 total, 2 thin omitted)

### Community 0 - "release-sandboxes.js"
Cohesion: 0.05
Nodes (90): baseUsername(), addIds(), ageDays(), ageTone(), asList(), backupMatchesOrg(), endpointKind(), flowOutsideReasons() (+82 more)

### Community 1 - "deploy.js"
Cohesion: 0.05
Nodes (61): ALL_TYPES, allowedTestLevels(), assembleParentFile(), briefDiff(), buildDeployEntries(), changesForPrompt(), CHILD_TAGS, CHILD_TYPES (+53 more)

### Community 2 - "app-tabs.js"
Cohesion: 0.05
Nodes (105): apexOutline(), attrs(), auraOutline(), countAll(), depthAt(), FORMULA_WORDS, formulaFields(), formulaFunctions() (+97 more)

### Community 3 - "object-creator.js"
Cohesion: 0.06
Nodes (41): describeFieldType(), describeToProposal(), EXISTING_EDITABLE, existingFieldChanges(), fieldDefaults(), fieldDetailSummary(), NEEDS_DETAILS, permissionSetNameFor() (+33 more)

### Community 5 - "release-deploy.js"
Cohesion: 0.08
Nodes (73): mergeMembers(), packageCount(), sourceProject(), chatDeployFailures(), SearchSelect(), loadCatalog(), waitForDeploy(), putSession() (+65 more)

### Community 6 - "release-ui.js"
Cohesion: 0.10
Nodes (38): permissionHolders(), allTypes(), compareCounts(), dependencyGaps(), otherTypes(), TYPE_PRESETS, backtrack(), diffLines() (+30 more)

### Community 7 - "useFfSession"
Cohesion: 0.17
Nodes (34): fmtDateTime(), fmtNum(), ffFmtTs(), ApexJobsCard(), AuditCard(), ffAgo(), fmtStorage(), isSfIdLike() (+26 more)

### Community 8 - "import.js"
Cohesion: 0.11
Nodes (33): ffBulkFetch(), ffBulkIngestClose(), ffBulkIngestCreate(), ffBulkIngestResults(), ffBulkIngestStatus(), ffBulkIngestUpload(), ffBulkJobCancel(), ffBulkPoll() (+25 more)

### Community 9 - "llm-stream.test.js"
Cohesion: 0.11
Nodes (23): n(), usageFromClaude(), usageFromGemini(), usageFromOpenAI(), CLAUDE_DEFAULT_MODEL, ClaudeProvider, headers(), stopReasonError() (+15 more)

### Community 10 - "records.js"
Cohesion: 0.11
Nodes (42): INSPECTOR_TABS, InspectorPanel(), SessionBar(), TAB_ROW2, ffApiModeOf(), ffApiPath(), ffFmtRelative(), fmtSfCell() (+34 more)

### Community 11 - "core/org-guide.js"
Cohesion: 0.09
Nodes (44): layoutGraph(), noOverlap(), sizeOf(), wrapText(), aiInputFor(), anchor(), apexFacts(), areaRanking() (+36 more)

### Community 12 - "apex.js"
Cohesion: 0.12
Nodes (31): apexErrorForAi(), fixDropsCode(), fixSummary(), norm(), APEX_LOG_LEVELS, buildExecuteAnonymousEnvelope(), CATEGORIES, categoryLevel() (+23 more)

### Community 13 - "metadata-soap.js"
Cohesion: 0.18
Nodes (30): isSfId(), buildLayoutItem(), CUSTOMLINK_AFTER, ensureLayoutCustomLinks(), findLayoutItemTemplate(), fixCustomLinksWithFields(), layoutNeedsRepair(), pickLayoutFieldColumn() (+22 more)

### Community 14 - "dev-server.js"
Cohesion: 0.05
Nodes (54): accountHistory, accounts, addonDir, apexClasses, api(), appliedTabs, contacts, coverage (+46 more)

### Community 15 - "access-data.js"
Cohesion: 0.17
Nodes (25): combineAccess(), soqlIdList(), capped(), fieldPermRows(), loadCompareData(), loadPermFieldNames(), loadPermSetList(), loadPermSetsWithPerms() (+17 more)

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
Cohesion: 0.15
Nodes (20): describe(), ENDS, finish(), groupBy(), insights(), lineNo(), ms(), normalizeQuery() (+12 more)

### Community 20 - "flow-story.js"
Cohesion: 0.13
Nodes (35): actionText(), asList(), ELEMENT_KEYS, elementsOf(), flowKind(), flowStory(), flowSummary(), ICON (+27 more)

### Community 21 - "deploy-api.js"
Cohesion: 0.15
Nodes (26): arr(), chunk(), keepListRow(), num(), summarizeDeployResult(), reportSessionExpired(), cancelDeploy(), connFor() (+18 more)

### Community 22 - "tabs/org-guide.js"
Cohesion: 0.09
Nodes (49): storyText(), An, handbookPrompt(), parseCitations(), suggestedQuestions(), businessPrompt(), eli5Batches(), askOrg() (+41 more)

### Community 23 - "ai-builder.test.js"
Cohesion: 0.11
Nodes (30): builderSystem(), builderUser(), buildStep(), contextFor(), finish(), GUESS, MAX_QUESTIONS, mergeQuestions() (+22 more)

### Community 24 - "ai-flows-ui.js"
Cohesion: 0.06
Nodes (78): addRecent(), AiFlows(), condText(), errText(), FixIt(), FlowChat(), FlowView(), k() (+70 more)

### Community 25 - "llm.js"
Cohesion: 0.11
Nodes (35): setShowUsageToast(), abortError(), AI_LEAN_KEY, AI_LIMIT_KEY, AI_REUSE_KEY, aiBigLimit(), aiBudget(), aiLean() (+27 more)

### Community 26 - "mock-release.js"
Cohesion: 0.08
Nodes (46): splitParentFile(), dataMapperFiles(), omniProcessFiles(), applyZip(), baseObject(), comp(), critRule(), deployResultXml() (+38 more)

### Community 27 - "release-impact.js"
Cohesion: 0.12
Nodes (33): typeLabel(), codeMentions(), flowDeleteReport(), groupRefs(), IMPACT_TYPES, impactForPrompt(), impactVerdict(), verdictFromFindings() (+25 more)

### Community 28 - "omnistudio.js"
Cohesion: 0.05
Nodes (101): addPath(), buildModel(), checkSample(), counts(), decodeXml(), diffCsvRows(), diffDataMappers(), diffSummary() (+93 more)

### Community 29 - "metadata-xml.js"
Cohesion: 0.15
Nodes (28): buildAnyFieldXml(), buildCompactLayoutXml(), buildFieldXml(), buildLayoutXml(), buildListMetadataBody(), buildListViewXml(), buildObjectXml(), buildProfileXml() (+20 more)

### Community 30 - ".deployObject"
Cohesion: 0.13
Nodes (8): isDuplicateError(), isRelationshipCollisionError(), matchProfileFullName(), PROFILE_ALIASES, relationshipCollisionName(), escapeSoqlString(), isNonTransientDeployError(), sortFieldsForDeploy()

### Community 31 - "manifest.json"
Cohesion: 0.06
Nodes (33): action, default_icon, default_title, background, service_worker, type, commands, open-object-creator (+25 more)

### Community 32 - "bundle-order.test.js"
Cohesion: 0.48
Nodes (5): AURA_ORDER, bundleCreateOrder(), hasSecurityEnforced(), isSecurityEnforcedError(), securityEnforcedToUserMode()

### Community 33 - "metadata-templates.js"
Cohesion: 0.10
Nodes (42): CMDT_FIELD_TYPES, APEX_TEMPLATES, apexClassSource(), apexController(), apexControllerTest(), apexTriggerSource(), AURA_INTERFACES, AURA_TEMPLATES (+34 more)

### Community 34 - "object-builder-rules.js"
Cohesion: 0.09
Nodes (48): Check(), csv(), Dependencies(), ExistingFieldDetails(), FEATURES, FieldDetails(), FieldSuggest(), Input() (+40 more)

### Community 35 - "release-manual.js"
Cohesion: 0.21
Nodes (17): detectSteps(), mergeRunbook(), names(), pendingPreSteps(), runbookProgress(), sortRunbook(), STEP_CATALOG, stepsForPrompt() (+9 more)

### Community 36 - "builder-fixes.test.js"
Cohesion: 0.07
Nodes (23): buildChatEntry(), CHAT_HISTORY_KEY, CHAT_HISTORY_LIMIT, chatTime(), chatToState(), INTERRUPTED_DEPLOY_MSG, loadChatHistory(), loadInspectorState() (+15 more)

### Community 37 - "coverage-run.js"
Cohesion: 0.12
Nodes (34): abortableItems(), coverageLineMap(), coveringTestClasses(), extractMethodSource(), groupTestResults(), isSfId(), nextPoll(), parseStackTrace() (+26 more)

### Community 38 - "tabs/metadata.js"
Cohesion: 0.10
Nodes (33): EDITABLE_KINDS, searchDataMappers(), explainMetadata(), currentHost(), isInspectorTab(), metadataTargetFromUrl(), openMetadataInTab(), orgApiVersions() (+25 more)

### Community 39 - "sharing-compare.js"
Cohesion: 0.17
Nodes (25): ACCESS, buildSharingPageMatrix(), describeSharingDiff(), differs(), markUnreadSharing(), objOfKey(), SETTING_LABELS, settingLabel() (+17 more)

### Community 40 - "handbook-plus.js"
Cohesion: 0.17
Nodes (23): accessSummary(), askContext(), asList(), buildChecklist(), changesSince(), checklistProgress(), explainFlexiPage(), lc() (+15 more)

### Community 41 - "ai-builder-ui.js"
Cohesion: 0.12
Nodes (33): AIB_HISTORY_KEY, AIB_HISTORY_LIMIT, loadBuilds(), readAll(), removeBuild(), saveBuild(), restoreSession(), AiBuilder() (+25 more)

### Community 42 - "soql-complete.js"
Cohesion: 0.15
Nodes (25): applyCompletion(), childObjectFor(), clauseAt(), CLAUSES, closeParenAfter(), fieldItems(), KEYWORDS_AFTER, maskNested() (+17 more)

### Community 43 - "ai-usage.js"
Cohesion: 0.10
Nodes (50): bare(), costOf(), formatCost(), PRICE_OVERRIDES_KEY, priceFor(), PRICES, PRICES_CHECKED, addToTotals() (+42 more)

### Community 44 - "metadata-deploy.js"
Cohesion: 0.16
Nodes (24): lintText(), auraMeta(), classMeta(), compileErrorText(), draftPackage(), draftTestOptions(), esc(), isTest() (+16 more)

### Community 45 - "metadata-save.js"
Cohesion: 0.19
Nodes (23): AURA_SUFFIX, auraPath(), changedFiles(), CONTAINER_MEMBER, containerName(), editDraftFromSource(), langForPath(), newApexClasses() (+15 more)

### Community 46 - "ref_node_assert"
Cohesion: 0.27
Nodes (4): cleanDetail(), friendlyError(), RULES, statusOf()

### Community 47 - "package.json"
Cohesion: 0.10
Nodes (23): description, devDependencies, eslint@^9.39.5, eslint-plugin-react-hooks@^5.2.0, globals@^15.15.0, pixelmatch@^6.0.0, playwright-core@^1.64.1, pngjs@^7.0.0 (+15 more)

### Community 48 - "ai.js"
Cohesion: 0.14
Nodes (30): AI_CODE_KINDS, AURA_FILES, balanced(), checkCodeBundle(), classRole(), clean(), codeOnly(), expectedPaths() (+22 more)

### Community 49 - "tabs/access.js"
Cohesion: 0.13
Nodes (25): diffSummary(), filterMatrix(), markUnreadSections(), matchPermSet(), matchUser(), mergeCompareData(), pickKey(), splitPick() (+17 more)

### Community 50 - "export.js"
Cohesion: 0.08
Nodes (55): countCsvRecords(), endOfFirstRecord(), mergeCsvChunks(), normalizeLocator(), csvEscape(), decodeCsvBytes(), guardFormula(), parseCsv() (+47 more)

### Community 51 - "tabs/release-history.js"
Cohesion: 0.08
Nodes (79): chunkMembers(), classifyComponents(), componentsFromZip(), componentText(), fileWeight(), membersFromKeys(), mergeZipFiles(), presetTypes() (+71 more)

### Community 52 - "docs/FEATURES.md"
Cohesion: 0.12
Nodes (24): docs/FEATURES.md, Access (Compare, Sharing, Risky access, Approvals), API Explorer, App Tab Manager, Code Coverage, Metadata draft editor and Check compile, Export (Data API / Bulk API 2.0), Import (+16 more)

### Community 53 - "cmdt-data.js"
Cohesion: 0.23
Nodes (21): cmdtRecordXml(), cmdtTypeXml(), createMetadataBody(), deleteMetadataBody(), esc(), mergedRecord(), parseCreateResult(), toApiName() (+13 more)

### Community 54 - "compKey"
Cohesion: 0.10
Nodes (30): AUDIT_PHRASES, auditDelete(), auditPermissionEdits(), buildChanges(), changeCounts(), inRange(), sourceMemberDeletes(), trustedDate() (+22 more)

### Community 55 - "button.js"
Cohesion: 0.20
Nodes (23): applyLauncherPos(), clampPx(), closeSidebar(), closeUserPopup(), createButton(), defaultPx(), dismissLauncherTip(), fetchUserCard() (+15 more)

### Community 56 - "core/metadata.js"
Cohesion: 0.22
Nodes (16): asList(), conditionText(), elementDetails(), elementNext(), erLayout(), FLOW_ELEMENT_TYPES, FLOW_TYPES, flowSteps() (+8 more)

### Community 57 - "metadata-quality.js"
Cohesion: 0.19
Nodes (20): DUP_KEYS, duplicateGroups(), fmtNum(), isBlank(), norm(), NUMERIC, profileFields(), qualityFields() (+12 more)

### Community 58 - "ai-builder-api.js"
Cohesion: 0.12
Nodes (38): listViewXml(), coerceValue(), normalizeRecordSpec(), activeUsers(), AI_BUILDER_API, allObjects(), cache, createRow() (+30 more)

### Community 59 - "handbook-export.js"
Cohesion: 0.20
Nodes (19): arrowPath(), DIAGRAM_KINDS, diagramSvg(), EDGE, esc(), legendKinds(), shapePath(), anchor() (+11 more)

### Community 60 - "mock-analytics.js"
Cohesion: 0.12
Nodes (25): aggValue(), analyticsLlm(), analyticsRest(), analyticsSoap(), analyticsState(), answersOf(), cell(), COLS (+17 more)

### Community 61 - "api.js"
Cohesion: 0.29
Nodes (17): addHistory(), apiLinks(), byteSize(), formatXml(), METHODS, normalizePath(), prettyBody(), REST_PRESETS (+9 more)

### Community 62 - "OptionsApp"
Cohesion: 0.07
Nodes (39): CELEBRATE_VARIANT_KEY, CELEBRATE_VARIANTS, checkOrigins(), checkProviderNetworkAccess(), effectiveBaseUrl(), ensureProviderAccess(), FIXED_PROVIDER_ORIGINS, getCachedModels() (+31 more)

### Community 63 - "EmptyState"
Cohesion: 0.25
Nodes (12): EMPTY_ARTS, emptyArtSvg(), MOTIFS, EmptyState(), approvalAction(), ApprovalsView(), ItemRow(), mapWorkitem() (+4 more)

### Community 64 - "ffTakeSnapshot"
Cohesion: 0.21
Nodes (11): saveInspectorState(), ffAtLeast(), ffClone(), ffTakeSnapshot(), ffTrim(), initApp(), installMessageFocus(), isInView() (+3 more)

### Community 65 - "core/access.js"
Cohesion: 0.12
Nodes (30): ACCESS, baseColumnLabels(), buildCompareMatrix(), buildRoleGroupMatrix(), CHILD_ACCESS, columnLabels(), COMPARE_PARTS, decodeXml() (+22 more)

### Community 66 - "ai-fallback.test.js"
Cohesion: 0.19
Nodes (10): allFailedMessage(), COOLDOWN_MS, endpointOrder(), failoverReason(), abortError(), FreeTestProvider, resetFreeState(), state (+2 more)

### Community 67 - "github.js"
Cohesion: 0.15
Nodes (22): base64ToBytes(), bytesToBase64(), crc32(), CRC_TABLE, dec, deflateRaw(), enc, inflateRaw() (+14 more)

### Community 68 - "package.js"
Cohesion: 0.13
Nodes (12): addonDir, centrals, centralSize, distDir, end, EXCLUDE, listFiles(), locals (+4 more)

### Community 69 - "queryAll"
Cohesion: 0.20
Nodes (20): childLists(), historyRows(), historySource(), nameFieldOf(), NAMELESS, parentLinks(), parentNameField(), parentNameQuery() (+12 more)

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

### Community 74 - "analyzers.js"
Cohesion: 0.31
Nodes (11): analyzePlan(), apexLoopIssues(), apiVersionOf(), hardcodedIds(), isTestClass(), overwriteRisks(), sizeProblems(), stripComments() (+3 more)

### Community 75 - "Verified bugs in v1.6.0"
Cohesion: 0.19
Nodes (14): Getting around (launcher, tool bar, tours), SaralForce v2.0 Discovery Report, Proposed architecture direction, Verified bugs in v1.6.0, Code health findings, Session id leaked to page sessionStorage, SaralForce v2.0 Plan, Decision: no build step, native ES modules (+6 more)

### Community 76 - "runApiNamesToggle"
Cohesion: 0.13
Nodes (19): apiFieldKind(), apiNamesToast(), buildApiChip(), buildApiKindChip(), copyApiText(), copyTextPlain(), deepElements(), ensureApiNamesStyle() (+11 more)

### Community 77 - "showcase.js"
Cohesion: 0.17
Nodes (20): CHAPTERS, FEATURES, forPersona(), PERSONAS, searchFeatures(), STOP, TAB_LABELS, UNRELEASED_FEATURES (+12 more)

### Community 78 - "SaralForce Privacy Policy"
Cohesion: 0.18
Nodes (11): goodbye.html (uninstall farewell page), Feature highlights section and reinstall CTA, Uninstall feedback form (redacts secrets, POSTs to configured endpoint), Safety, privacy and limits, Settings and AI providers (Free test provider), SaralForce Privacy Policy, Policy: AI features run only on click, using user-supplied provider key, What the extension accesses (sid cookie, org data, LLM key) (+3 more)

### Community 79 - "messaging.js"
Cohesion: 0.25
Nodes (12): getParentOrigin(), isFromTrustedParent(), isLoopbackOrigin(), isSalesforceOrigin(), isTrustedFrameOrigin(), postToParent(), queryHostRecord(), runningAsExtensionPage() (+4 more)

### Community 80 - "inspector.js"
Cohesion: 0.21
Nodes (15): apiVersion, defaultApiVersion, getMyDomain(), sf, startSalesforceLogin(), Constants, getBrowserType(), getClientId() (+7 more)

### Community 81 - "analytics-api.js"
Cohesion: 0.20
Nodes (19): dashboardContext(), folderApply(), addFolderShares(), base(), createFolder(), createReport(), deleteDashboard(), deleteFolder() (+11 more)

### Community 82 - "list-view.js"
Cohesion: 0.21
Nodes (14): LIST_OPERATORS, LIST_SCOPES, listViewApiName(), listViewKind, listViewSoql(), listViewToken(), normalizeListViewSpec(), quote() (+6 more)

### Community 83 - "mock-sandboxes.js"
Cohesion: 0.40
Nodes (9): addSandboxChecklistMock(), body(), bulkJobs, iso(), newProc(), reset(), resetSandboxes(), sandboxRest() (+1 more)

### Community 84 - "index.js"
Cohesion: 0.10
Nodes (23): groupKind, list(), normalizeGroupSpec(), str(), HANDOFF_KINDS, AREAS, KINDS, API_NAME_RE (+15 more)

### Community 85 - "apex-lint.js"
Cohesion: 0.36
Nodes (10): argCount(), closeParen(), FAKE_APIS, lineOf(), LINT_MAX_CHARS, lintApex(), lintFiles(), lintLwcJs() (+2 more)

### Community 86 - "scripts"
Cohesion: 0.14
Nodes (13): dependencies, react@^18.2.0, react-dom@^18.2.0, scripts, copy-react, dev, lint, package (+5 more)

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
Cohesion: 0.12
Nodes (10): [cmd, a, b], FROZEN_TIME, root, shotsDir, TABS, THEMES, files, inspectorDir (+2 more)

### Community 92 - "XML"
Cohesion: 0.40
Nodes (3): XML, parseResponse(), buildRequest()

### Community 93 - "github-settings.js"
Cohesion: 0.53
Nodes (5): GITHUB_ORIGIN, saveGithubConfig(), testGithub(), GitHubCard(), requestAccess()

### Community 95 - "inspector.js"
Cohesion: 0.12
Nodes (33): applyDefaultLimit(), escapeSoqlLike(), FORMAT_MAJORS, FORMAT_MINORS, maskNested(), maskStrings(), soqlFromObject(), soqlNeedsLimit() (+25 more)

### Community 96 - "dashboard.js"
Cohesion: 0.26
Nodes (11): COMPONENT_TYPES, dashboardApiName(), dashboardKind, dashboardPackageXml(), dashboardXml(), findReport(), normalizeDashboardSpec(), xmlEsc() (+3 more)

### Community 97 - "zone-date.js"
Cohesion: 0.50
Nodes (7): dateInZone(), daysAgoInZone(), offsetAt(), parts(), whenInZone(), zoneMidnight(), now

### Community 98 - "org-guide-data.js"
Cohesion: 0.33
Nodes (12): COMMON_OBJECTS, idList(), inChunks(), loadGuideData(), loadHandbookExtras(), loadRecordAccess(), loadRecordPages(), pool() (+4 more)

### Community 99 - "report-folder.js"
Cohesion: 0.29
Nodes (6): ACCESS_TYPES, findShareTarget(), folderApiName(), normalizeFolderSpec(), reportFolderKind, SHARE_TYPES

## Knowledge Gaps
- **44 isolated node(s):** `RFC-4180`, `sessionError`, `Access (Compare, Sharing, Risky, Approvals)`, `API Explorer`, `Code Coverage` (+39 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 621 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Architecture layout` connect `object-creator.js` to `ai-fallback.test.js`, `background.js`, `records.js`, `inspector.js`, `SaralForce browser extension`, `button.js`, `OptionsApp`, `manifest.json`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `DeployView()` (e.g. with `bytesToText()` and `FFBadge()`) actually correct?**
  _`DeployView()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4180`, `sessionError`, `Access (Compare, Sharing, Risky, Approvals)` to the rest of the system?**
  _44 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `release-sandboxes.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05416666666666667 - nodes in this community are weakly interconnected._
- **Why does `App` connect `App` to `ffTakeSnapshot`, `app-tabs.js`, `object-creator.js`, `builder-fixes.test.js`, `metadata-soap.js`, `messaging.js`, `tour-runner.js`, `metadata-xml.js`, `.deployObject`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `deploy.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0539906103286385 - nodes in this community are weakly interconnected._
- **Why does `hasValidConfig()` connect `tabs/org-guide.js` to `metadata-templates.js`, `app-tabs.js`, `object-creator.js`, `App`, `coverage-run.js`, `tabs/metadata.js`, `useFfSession`, `release-ui.js`, `tabs/access.js`, `export.js`, `log-profile.js`, `ai-flows-ui.js`, `llm.js`, `metadata-quality.js`, `OptionsApp`, `inspector.js`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._