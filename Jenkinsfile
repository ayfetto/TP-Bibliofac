pipeline {
    agent any

    options {
        timeout(time: 15, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }

    stages {
        stage('Installation') {
            steps {
                script {
                    docker.image('node:24-alpine').inside {
                        sh 'npm ci'
                    }
                }
            }
        }

        stage('Contrôles') {
            parallel {
                stage('Lint') {
                    steps {
                        script {
                            docker.image('node:24-alpine').inside {
                                sh 'npm ci'
                                sh 'npm run lint'
                            }
                        }
                    }
                }

                stage('Tests') {
                    steps {
                        script {
                            docker.image('node:24-alpine').inside {
                                sh 'npm ci'
                                sh 'npm test'
                            }
                        }
                    }
                    post {
                        always {
                            junit allowEmptyResults: true, testResults: 'reports/junit.xml'
                            archiveArtifacts allowEmptyArchive: true,
                                             artifacts: 'coverage/lcov-report/**'
                        }
                    }
                }
            }
        }

        stage('Image Docker') {
            when {
                branch 'main'
            }
            steps {
                sh "docker build -t bibliofac:${env.BUILD_NUMBER} ."
            }
        }

        stage('Vérification de l’image') {
            when {
                branch 'main'
            }
            steps {
                script {
                    def containerName = "bibliofac-check-${env.BUILD_NUMBER}"
                    try {
                        sh "docker run -d --name ${containerName} -p 3000:3000 bibliofac:${env.BUILD_NUMBER}"
                        sh '''
                            set -eu
                            for i in $(seq 1 20); do
                              if curl -fsS http://localhost:3000/health; then
                                exit 0
                              fi
                              sleep 2
                            done
                            echo "Health check failed"
                            exit 1
                        '''
                    } finally {
                        sh "docker rm -f ${containerName} || true"
                    }
                }
            }
        }
    }

    post {
        success {
            echo "Build réussi — branche : ${env.BRANCH_NAME}, build : ${env.BUILD_NUMBER}"
        }
        failure {
            echo "Build échoué — branche : ${env.BRANCH_NAME}, build : ${env.BUILD_NUMBER}"
        }
        always {
            echo "Fin du pipeline — ${env.BRANCH_NAME} #${env.BUILD_NUMBER}"
        }
    }
}
