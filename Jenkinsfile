pipeline {
  agent { label 'general' }
  options {
    timestamps()
    timeout(time: 10, unit: 'MINUTES')
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '20'))
  }
  stages {
    stage('Gitleaks') {
      steps {
        sh '''#!/usr/bin/env bash
set -euo pipefail
test "$(git rev-parse --is-shallow-repository)" = false
tar -cf - .git | docker run --rm -i --entrypoint sh ghcr.io/gitleaks/gitleaks:v8.30.1 -eu -c '
  mkdir /scan
  tar -xf - -C /scan
  cd /scan
  gitleaks git --log-opts=--all --redact=100 --no-banner
'
'''
      }
    }
  }
}
