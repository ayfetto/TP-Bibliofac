
pipeline {
    agent any

    options {
        timeout(time: 15, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }

    stages {
        stage('Installation') {
            steps {
                echo 'Installation des dependances Node.js'
                bat 'node --version'
                bat 'npm --version'
                bat 'npm ci'
            }
        }

        stage('Controles') {
            parallel {
                stage('Lint') {
                    steps {
                        echo 'Verification de la qualite du code'
                        bat 'npm run lint'
                    }
                }

                stage('Tests') {
                    steps {
                        echo 'Execution des tests'
                        bat 'npm test'
                    }
                    post {
                        always {
                            junit allowEmptyResults: true,
                                  testResults: 'reports/junit.xml'

                            archiveArtifacts(
                                allowEmptyArchive: true,
                                artifacts: 'coverage/lcov-report/**'
                            )
                        }
                    }
                }
            }
        }

        stage('Docker Diagnostic') {
            steps {
                echo 'Checking Jenkins access to Docker'

                bat 'whoami'
                bat 'where docker'

                script {
                    def engineStatus = bat(
                        returnStatus: true,
                        script: 'docker version'
                    )

                    if (engineStatus != 0) {
                        error('Jenkins cannot communicate with Docker Engine')
                    }

                    echo 'Docker Engine is accessible from Jenkins'
                }
            }
        }

        stage('Verification') {
            when {
                branch 'main'
            }
            steps {
                bat 'node --check src/app.js'
                bat 'node --check src/regles.js'
            }
        }
    }

    post {
        success {
            echo "Build reussi — branche : ${env.BRANCH_NAME}, build : ${env.BUILD_NUMBER}"
        }
        failure {
            echo "Build echoue — branche : ${env.BRANCH_NAME}, build : ${env.BUILD_NUMBER}"
        }
        always {
            echo "Fin du pipeline — ${env.BRANCH_NAME} #${env.BUILD_NUMBER}"
        }
    }
}
